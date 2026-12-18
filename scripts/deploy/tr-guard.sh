#!/usr/bin/env bash
# Refuses a Turkish build that still names the German seat or an amount in euro.
# Usage: tr-guard.sh <build directory>. Exit 0 clean, 1 hit, 2 scan error.
# softlyx.tr is a Turkish business. Only the files a visitor reads as they are
# are scanned: the JavaScript bundles carry every language of the shared code.
# Lira is allowed, the savings example counts in it (owner, 2026-12-18).

set -uo pipefail

dir="${1:?usage: tr-guard.sh <build directory>}"
[ -d "$dir" ] || { echo "No build directory '$dir'." >&2; exit 2; }

bad=0
for pattern in 'Siegburg' '€' '\beuros?\b' '\bEURs?\b' '\bavro\b'; do
  rc=0
  # Case-insensitive: "euros" in running text counts as much as "EUR".
  hits="$(grep -rliE --include='*.html' --include='*.xml' --include='*.txt' --include='*.json' \
    --include='*.webmanifest' --exclude='index.csr.html' -- "$pattern" "$dir")" || rc=$?
  if [ "$rc" -eq 0 ]; then
    echo "The Turkish build still says '$pattern':" >&2
    sed 's/^/  /' <<<"$hits" >&2
    bad=1
  elif [ "$rc" -ne 1 ]; then
    echo "Could not scan the build for '$pattern' (grep exit $rc)." >&2
    exit 2
  fi
done
[ "$bad" -eq 0 ] || exit 1
echo 'No German seat and no euro amount in the Turkish build.'
