#!/usr/bin/env bash
# Both sites, softlyx.tr first: softlyx.de names the Turkish pages in its hreflang
# links, so they must be live before the German build goes out. If the Turkish
# deploy fails, set -e stops here and softlyx.de is not touched.

set -euo pipefail
DIR="$(dirname "${BASH_SOURCE[0]}")"
bash "$DIR/tr.sh"
bash "$DIR/de.sh"
