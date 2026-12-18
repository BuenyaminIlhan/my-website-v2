#!/usr/bin/env bash
# Builds softlyx.tr, refuses German or euro leftovers, uploads with rsync over SSH
# and checks that the live site serves this build.
# Needs: TR_SSH_HOST, TR_SSH_USER and TR_SSH_KEY_FILE, the deploy key that the
# server pins to `rrsync /var/www/softlyx.tr` (deploy/README.md).

source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

need_tool rsync
need_tool ssh
need_tool curl
need_env TR_SSH_HOST TR_SSH_USER TR_SSH_KEY_FILE
need_plain TR_SSH_HOST TR_SSH_USER
[ -r "$TR_SSH_KEY_FILE" ] || fail "TR_SSH_KEY_FILE '$TR_SSH_KEY_FILE' is not a readable file."
# rsync -e takes the ssh command as one string: a space in the path would split it.
[[ "$TR_SSH_KEY_FILE" != *[[:space:]]* ]] || fail "TR_SSH_KEY_FILE may not contain spaces."
take_deploy_lock
require_released_main
install_exact_dependencies

OUT="dist/softlyx-tr/browser"
TARGET="${TR_SSH_USER}@${TR_SSH_HOST}"
# Only the deploy key, never the agent's or the default keys: another key of the
# same user may not be pinned to rrsync, and then ":/" would be the real root.
SSH=(ssh -o IdentitiesOnly=yes -o IdentityAgent=none -i "$TR_SSH_KEY_FILE" -o StrictHostKeyChecking=yes -o BatchMode=yes -o ConnectTimeout=20)

# rrsync refuses anything that is not rsync. A shell command that runs means the
# key is not pinned, and --delete would reach outside the site: stop.
# Judged by the output, not the exit code: a probe with `true` once returned 0
# against a pinned key (2026-12-18). Only stdout counts, because rrsync may
# quote the refused command in its error message on stderr.
marker="softlyx-shell-probe-$$"
probe="$("${SSH[@]}" "$TARGET" echo "$marker" 2> /dev/null || true)"
if grep -qF "$marker" <<<"$probe"; then
  fail "the deploy key opens a shell on $TR_SSH_HOST; pin it to rrsync first (deploy/README.md)."
fi
# The target root must be the site: an index.html there, no system directories.
listing="$(rsync --list-only -e "${SSH[*]}" "$TARGET:/")" || fail "could not list the target on $TR_SSH_HOST."
grep -qE ' index\.html$' <<<"$listing" || fail "the target on $TR_SSH_HOST has no index.html; is it the site directory?"
if grep -qE ' (etc|home|usr|var|root|bin)$' <<<"$listing"; then
  fail "the target on $TR_SSH_HOST looks like a system root, not the site."
fi

npm run build:tr
bash "$(dirname "${BASH_SOURCE[0]}")/tr-guard.sh" "$OUT" || fail "the Turkish build is not clean."

# New files land first, then all are renamed into place and old ones removed.
# index.csr.html carries the German head and is never served.
rsync -az --delete --delay-updates --delete-delay --chmod=D755,F644 \
  --exclude='index.csr.html' --exclude='/.well-known/' \
  -e "${SSH[*]}" \
  "$OUT/" "$TARGET:/"

check_live "https://softlyx.tr/" "$OUT/index.html" tr

# The redirects live in an nginx include on the VPS (deploy/nginx/softlyx-tr-redirects.conf).
# If the server block loses that include, nothing else would notice.
expect_status() {
  local path="$1" status="$2" location="${3:-}" head
  head="$(curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' "https://softlyx.tr$path")"
  # curl prints "404 " (empty redirect_url) for a page that does not redirect.
  [ "$head" = "$status $location" ] || fail "https://softlyx.tr$path answers '$head', expected '$status $location'."
}
expect_status /blog 301 https://softlyx.tr/
expect_status /en/ 301 https://softlyx.de/en/
expect_status /index.csr.html 404
echo 'The redirects of the former addresses are live.'
