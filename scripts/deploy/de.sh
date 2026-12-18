#!/usr/bin/env bash
# Builds softlyx.de, runs the checks that guarded the former GitHub deploy, uploads
# to IONOS with lftp over SFTP and checks that the live site serves this build.
# Needs: DE_SFTP_HOST, DE_SFTP_USER. The password is asked for, or taken from
# LFTP_PASSWORD if set (lftp --env-password). It never goes on a command line.
# The IONOS host key must already be in ~/.ssh/known_hosts (deploy/README.md):
# lftp does not accept unknown keys, so the password never goes to a wrong host.

source "$(dirname "${BASH_SOURCE[0]}")/common.sh"

need_tool lftp
need_tool curl
need_env DE_SFTP_HOST DE_SFTP_USER
need_plain DE_SFTP_HOST DE_SFTP_USER
take_deploy_lock
require_released_main
install_exact_dependencies

OUT="dist/my-website-v2/browser"
npm run test:contrast
npm run test:sweep
npm run build

# No --delete: hashed bundles of older builds stay, so pages still open in a
# browser keep working. Old files are swept by the server-cleanup workflow.
open_cmd="open -u $DE_SFTP_USER sftp://$DE_SFTP_HOST"
[ -n "${LFTP_PASSWORD:-}" ] && open_cmd="open --env-password -u $DE_SFTP_USER sftp://$DE_SFTP_HOST"
lftp -e "set net:max-retries 3; $open_cmd; mirror --reverse --parallel=5 $OUT/ /website/; quit"

check_live "https://softlyx.de/" "$OUT/index.html" de
