#!/usr/bin/env bash
# The server half of the softlyx.de sweep. Called by sweep-de.sh after the gate and
# the build; kept apart so that tests can run it against a fake lftp.
#
# Usage: sweep-core.sh <build dir>   (the confirmation word is read from stdin)
# Needs: DE_SFTP_HOST, DE_SFTP_USER, LFTP_PASSWORD. Optional SWEEP_STATUS_FILE: gets
# "removed" when this run deleted files.
#
# Deletes only hashed bundles of older deploys (and the retired api/ip.php), and only
# when every check below passes and the owner typed the confirmation word.

set -euo pipefail

CONFIRM_WORD='alte-bundles-loeschen'
LEFTOVERS=('api/ip.php')
BUNDLE_REF='(main|chunk|polyfills|styles|scripts)-[A-Z0-9]+\.(js|css)'
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STALE_JS="$HERE/../stale-bundles.mjs"

fail() {
  echo "Sweep stopped: $*" >&2
  exit 1
}

DIR="${1:?usage: sweep-core.sh <build dir>}"
for v in DE_SFTP_HOST DE_SFTP_USER LFTP_PASSWORD; do
  [ -n "${!v:-}" ] || fail "$v is not set."
done
[[ "$DE_SFTP_HOST" =~ ^[A-Za-z0-9._-]+$ && "$DE_SFTP_USER" =~ ^[A-Za-z0-9._-]+$ ]] || fail "host or user has odd characters."

# The build must ship a root document, its main bundle and a stylesheet, or every
# bundle on the server would look stale.
[ -s "$DIR/index.html" ] || fail "the build has no index.html."
REF="$(grep -oE 'main-[A-Z0-9]+\.js' "$DIR/index.html" | head -1 || true)"
[ -n "$REF" ] && [ -s "$DIR/$REF" ] || fail "the build's index.html names no main bundle it ships."
ls "$DIR"/styles-*.css > /dev/null 2>&1 || fail "the build has no styles bundle."

# Work files. Their paths go into lftp command strings, so they are checked like any
# other name that does.
T="$(mktemp -d "${TMPDIR:-/tmp}/sweep-XXXXXX")"
[[ "$T" =~ ^[A-Za-z0-9._/-]+$ ]] || fail "temp path '$T' has characters lftp would misread."
trap 'rm -r -f -- "$T"' EXIT

# Unknown host keys are refused: known_hosts decides, as in de.sh. The password stays
# in the environment (--env-password), never on a command line.
lf() {
  lftp -e "set net:max-retries 3; set cmd:fail-exit yes; open --env-password -u $DE_SFTP_USER sftp://$DE_SFTP_HOST; $1 quit"
}

# Every file on the server, relative to /website/, directories left out.
list_server() {
  lf "find /website/;" | sed -E 's#^/website/##' | grep -vE '(^$|/$)' | sort -u
}

# Angular numbers the hydration state of a prerendered page differently from build to
# build (the ng-state script), even from the same source. Everything else must match.
page_body() {
  sed -E 's#<script id="ng-state" type="application/json">[^<]*</script>##g' "$1"
}

# Same page apart from the hydration numbering. Both files must be readable: two empty
# outputs would otherwise compare equal.
same_page() {
  [ -r "$1" ] && [ -r "$2" ] || return 1
  cmp -s <(page_body "$1") <(page_body "$2")
}

served_refs() {
  grep -ohE "$BUNDLE_REF" "$@" 2> /dev/null | sort -u || true
}

list_server > "$T/server-files.txt" || fail "could not list the server."
[ -s "$T/server-files.txt" ] || fail "the server listing is empty, which looks like a dead connection."
grep -vF '/' "$T/server-files.txt" > "$T/server-listing.txt" || true
lf "get /website/index.html -o $T/served-index.html;" > /dev/null || fail "could not fetch the served index.html."

# A: the server serves exactly this build's root document, so "not in this build"
#    means "not part of the live release".
same_page "$T/served-index.html" "$DIR/index.html" \
  || fail "the server serves another release than this build. Run npm run deploy:de first."

# B: the deploy of this build finished: every bundle it ships is on the server.
node "$STALE_JS" --missing "$T/server-listing.txt" "$DIR" > "$T/absent.txt"
if [ -s "$T/absent.txt" ]; then
  cat "$T/absent.txt" >&2
  fail "the server is missing bundles of this build. Run npm run deploy:de first."
fi

node "$STALE_JS" "$T/server-listing.txt" "$DIR" > "$T/stale.txt"
: > "$T/leftovers.txt"
for f in "${LEFTOVERS[@]}"; do
  if grep -qxF "$f" "$T/server-files.txt"; then echo "$f" >> "$T/leftovers.txt"; fi
done
cat "$T/stale.txt" "$T/leftovers.txt" > "$T/delete.txt"
echo "Stale bundles on the server: $(wc -l < "$T/stale.txt"), retired files: $(wc -l < "$T/leftovers.txt")"
if [ ! -s "$T/delete.txt" ]; then
  echo 'Nothing to remove. Done.'
  exit 0
fi

# C: every page the server holds is fetched, not only the pages of this build. An old
#    route left behind by an earlier release may still load an old bundle; then that
#    bundle stays and the sweep stops.
(cd "$DIR" && find . -name '*.html' | sed 's#^\./##' | sort) > "$T/build-docs.txt"
grep -E '\.html$' "$T/server-files.txt" > "$T/server-docs.txt" || true
if grep -qvE '^[A-Za-z0-9._/-]+$' "$T/server-docs.txt"; then
  fail "a page path on the server has a character that may not go into an lftp command."
fi
mkdir -p "$T/served"
n=0
gets=""
while read -r doc; do
  n=$((n + 1))
  echo "$doc" > "$T/served/$n.path"
  gets="$gets get /website/$doc -o $T/served/$n.html;"
done < "$T/server-docs.txt"
lf "$gets" > /dev/null || fail "could not fetch every page on the server."
got="$(find "$T/served" -name '*.html' | wc -l)"
[ "$got" -eq "$n" ] || fail "fetched $got of $n pages."

: > "$T/referenced.txt"
bad=0
for page in "$T"/served/*.html; do
  [ -e "$page" ] || continue
  doc="$(cat "${page%.html}.path")"
  served_refs "$page" > "$T/refs.txt"
  cat "$T/refs.txt" >> "$T/referenced.txt"
  if grep -qxFf "$T/refs.txt" "$T/stale.txt" 2> /dev/null && [ -s "$T/refs.txt" ]; then
    echo "The page $doc still loads: $(grep -xFf "$T/refs.txt" "$T/stale.txt" | tr '\n' ' ')" >&2
    bad=1
  fi
  if grep -qxF "$doc" "$T/build-docs.txt"; then
    # A page of this build must be served as built, apart from the hydration
    # numbering: that proves it complete and that it loads only what this build
    # ships (also pages without bundles, like the Google verification file).
    same_page "$page" "$DIR/$doc" \
      || { echo "The page $doc on the server differs from this build." >&2; bad=1; }
  else
    echo "On the server but not in this build: $doc"
    [ -s "$T/refs.txt" ] || echo "  (it names no bundle; if it is a page of an old release, check it by hand)"
  fi
done
sort -u -o "$T/referenced.txt" "$T/referenced.txt"
[ "$bad" -eq 0 ] || fail "pages on the server still need files from the delete list, or differ from this build."
# Only what is on the server now can go missing through this run: an old page that
# already points at a file long gone is reported, not blamed on the removal.
grep -xFf "$T/referenced.txt" "$T/server-listing.txt" > "$T/referenced-present.txt" || true
grep -vxFf "$T/server-listing.txt" "$T/referenced.txt" > "$T/referenced-absent.txt" || true
if [ -s "$T/referenced-absent.txt" ]; then
  echo "Pages on the server already name files that are not there (not changed by this run):"
  sed 's/^/  /' "$T/referenced-absent.txt"
fi

echo '--- would be deleted ---'
cat "$T/delete.txt"
IFS= read -r -p "Type $CONFIRM_WORD to delete these $(wc -l < "$T/delete.txt") files, anything else to stop: " answer || answer=''
if [ "$answer" != "$CONFIRM_WORD" ]; then
  echo 'Nothing deleted.'
  exit 0
fi

# The answer may have taken a while: check A again right before deleting.
lf "get /website/index.html -o $T/served-again.html;" > /dev/null || fail "could not fetch index.html again."
same_page "$T/served-again.html" "$DIR/index.html" || fail "a different release went live meanwhile. Nothing deleted."

# One rm per name; bundle names matched the anchored pattern of stale-bundles.mjs,
# the leftovers are fixed above.
cmds=""
while read -r f; do
  cmds="$cmds rm -f /website/$f;"
done < "$T/delete.txt"
[ -z "${SWEEP_STATUS_FILE:-}" ] || echo removed > "$SWEEP_STATUS_FILE"
# lftp's rm -f returns 0 even when nothing was removed; what counts is the check
# below that nothing from the list is left.
removal_ok=1
lf "$cmds" > /dev/null || removal_ok=0

# Verify both ways, also when the removal failed: nothing the site needs is gone,
# nothing on the list is left.
list_server > "$T/after-files.txt" || fail "could not list the server afterwards. Run npm run deploy:de to be safe."
[ -s "$T/after-files.txt" ] || fail "empty listing afterwards. Run npm run deploy:de to be safe."
grep -vF '/' "$T/after-files.txt" > "$T/after.txt" || true
lf "get /website/index.html -o $T/after-index.html;" > /dev/null || fail "could not fetch index.html afterwards. Run npm run deploy:de to be safe."
served_refs "$T/after-index.html" > "$T/after-refs.txt"
[ -s "$T/after-refs.txt" ] || fail "the served index.html names no bundle afterwards. Run npm run deploy:de now."
cat "$T/after-refs.txt" "$T/referenced-present.txt" | sort -u > "$T/must-exist.txt"
node "$STALE_JS" --missing "$T/after.txt" "$DIR" > "$T/gone.txt"
cat "$T/gone.txt" >> "$T/must-exist.txt"
broken=0
while read -r ref; do
  if ! grep -qxF "$ref" "$T/after.txt"; then
    echo "MISSING ON THE SERVER: $ref" >&2
    broken=$((broken + 1))
  fi
done < <(sort -u "$T/must-exist.txt")
[ "$broken" -eq 0 ] || fail "$broken needed file(s) are missing. Run npm run deploy:de now."
left=0
while read -r f; do
  if grep -qxF "$f" "$T/after-files.txt"; then
    echo "Still there: $f" >&2
    left=$((left + 1))
  fi
done < "$T/delete.txt"
[ "$removal_ok" -eq 1 ] && [ "$left" -eq 0 ] || fail "the removal did not finish ($left file(s) left)."
same_page "$T/after-index.html" "$DIR/index.html" \
  || echo 'Note: a different release is live now than when this run started; it is intact.'
echo "Removed $(wc -l < "$T/delete.txt") files. Everything the site references is in place."
