#!/usr/bin/env bash
# Removes hashed bundles of older deploys from softlyx.de (IONOS), plus the retired
# api/ip.php, and nothing else. de.sh uploads without --delete, so every old main-,
# chunk- and styles- file stays on the server. This script builds the released main,
# then sweep-core.sh works out exactly which files no page can still load, shows the
# list and deletes only after the owner types the confirmation. Without it, it only
# reports. Ported from the former workflow .github/workflows/server-cleanup.yml.
#
# Needs: DE_SFTP_HOST, DE_SFTP_USER; the password is asked for once (or LFTP_PASSWORD).
# Rollback if anything goes wrong: `npm run deploy:de` uploads every bundle again.

source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

need_tool lftp
need_tool curl
need_env DE_SFTP_HOST DE_SFTP_USER
need_plain DE_SFTP_HOST DE_SFTP_USER
take_deploy_lock
require_released_main
# The install scripts of npm ci do not get to see a password set beforehand.
password="${LFTP_PASSWORD:-}"
unset LFTP_PASSWORD
install_exact_dependencies

DIR="dist/my-website-v2/browser"
npm run test:sweep
npm run build

# One password for all sessions, kept in this process only.
LFTP_PASSWORD="$password"
unset password
if [ -z "$LFTP_PASSWORD" ]; then
  read -rsp "SFTP password for $DE_SFTP_USER: " LFTP_PASSWORD < /dev/tty
  echo
fi
export LFTP_PASSWORD

status="$(mktemp)"
trap 'rm -f -- "$status"' EXIT
core_ok=1
SWEEP_STATUS_FILE="$status" bash "$(dirname "${BASH_SOURCE[0]}")/sweep-core.sh" "$DIR" < /dev/tty || core_ok=0

# The retired IP endpoint must not answer any more once this run removed files,
# also when the core stopped after removing.
if [ "$(cat "$status")" = "removed" ]; then
  code="$(curl -s -o /dev/null -w '%{http_code}' https://softlyx.de/api/ip.php)" || code='000'
  [ "$code" != "000" ] || echo "Could not reach https://softlyx.de/api/ip.php to check it." >&2
  [ "$code" != "200" ] || fail "https://softlyx.de/api/ip.php still answers 200."
  echo "https://softlyx.de/api/ip.php answers $code now."
fi
[ "$core_ok" -eq 1 ] || fail "the sweep stopped; see the messages above."
