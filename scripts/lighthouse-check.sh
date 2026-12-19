#!/usr/bin/env bash
# Lighthouse against a production build, with a Chrome/Chromium that is already installed.
#
#   bash scripts/lighthouse-check.sh [build-folder] [path ...]
#
# Defaults: dist/my-website-v2/browser, paths "/" and "/angebot-aus-sprachnotiz/".
# Serves the build itself (scripts/lib/static-server.mjs), runs lighthouse mobile and desktop,
# writes JSON reports to $LH_OUT (default: a temp folder) and prints the four scores.
# Chrome: CHROME_PATH, else google-chrome / chromium on the PATH, else the newest Chromium of
# Playwright (~/.cache/ms-playwright). Firefox is not supported by Lighthouse.
# Exit 1 when a score is below LH_MIN (default 90), 2 when it could not measure.
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
build="${1:-$root/dist/my-website-v2/browser}"
[ $# -gt 0 ] && shift
paths=("$@")
[ ${#paths[@]} -eq 0 ] && paths=("/" "/angebot-aus-sprachnotiz/")
min="${LH_MIN:-90}"
# Pinned (supply-chain rule); raise it on purpose, after checking npm view lighthouse version.
LH_VERSION="${LH_VERSION:-13.9.1}"

find_chrome() {
  if [ -n "${CHROME_PATH:-}" ] && [ -x "$CHROME_PATH" ]; then echo "$CHROME_PATH"; return; fi
  for c in google-chrome google-chrome-stable chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1; then command -v "$c"; return; fi
  done
  ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2>/dev/null | sort -V | tail -n 1
}
chrome="$(find_chrome || true)"
if [ -z "$chrome" ]; then
  echo "No Chrome or Chromium found. Install one, e.g.: npx --yes playwright install chromium" >&2
  echo "(or set CHROME_PATH). Lighthouse cannot use Firefox." >&2
  exit 2
fi
[ -f "$build/index.html" ] || { echo "No build at $build. Run npm run build first." >&2; exit 2; }

out="${LH_OUT:-$(mktemp -d)}"
mkdir -p "$out"
serverlog="$out/server.log"
node --input-type=module -e "
import { pathToFileURL } from 'node:url';
const { serveStatic } = await import(pathToFileURL(process.argv[2]).href);
const s = await serveStatic(process.argv[1]);
console.log(s.url);
process.on('SIGTERM', () => s.close().then(() => process.exit(0)));
" "$build" "$root/scripts/lib/static-server.mjs" >"$serverlog" &
server=$!
trap 'kill $server 2>/dev/null || true' EXIT
for _ in $(seq 1 50); do [ -s "$serverlog" ] && break; sleep 0.1; done
base="$(head -n 1 "$serverlog")"
[ -n "$base" ] || { echo "Static server did not start." >&2; exit 2; }

export CHROME_PATH="$chrome"
flags="--headless=new --no-sandbox --disable-gpu"
status=0
for p in "${paths[@]}"; do
  for mode in mobile desktop; do
    name="$(echo "${mode}${p}" | tr '/' '_')"
    preset=()
    [ "$mode" = desktop ] && preset=(--preset=desktop)
    npx --yes lighthouse@"$LH_VERSION" "$base$p" --quiet --chrome-flags="$flags" "${preset[@]}" \
      --only-categories=performance,accessibility,best-practices,seo \
      --output=json --output-path="$out/$name.json" >/dev/null 2>"$out/$name.err" || { echo "lighthouse failed for $mode $p, see $out/$name.err" >&2; status=2; continue; }
    node -e "
      const r = JSON.parse(require('fs').readFileSync(process.argv[1], 'utf8'));
      const s = Object.entries(r.categories).map(([k, v]) => [k, Math.round(v.score * 100)]);
      console.log(process.argv[2].padEnd(8), process.argv[3].padEnd(28), s.map(([k, v]) => k + '=' + v).join('  '));
      process.exit(s.some(([, v]) => v < Number(process.argv[4])) ? 1 : 0);
    " "$out/$name.json" "$mode" "$p" "$min" || { [ $status -eq 0 ] && status=1; }
  done
done
echo "Reports: $out"
exit $status
