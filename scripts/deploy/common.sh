# Shared by the local deploy scripts. Sourced, not run.
# Credentials never live in this repository: they come from the environment of
# the machine that deploys (deploy/README.md).

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

fail() {
  echo "Deploy stopped: $*" >&2
  exit 1
}

need_tool() {
  command -v "$1" > /dev/null 2>&1 || fail "'$1' is not installed on this machine."
}

need_env() {
  local name
  for name in "$@"; do
    [ -n "${!name:-}" ] || fail "environment variable $name is not set (see deploy/README.md)."
  done
}

# Host and user names go into ssh and lftp command strings: letters, digits,
# dot, dash and underscore only, so a stray ';' or space can never become a command.
need_plain() {
  local name
  for name in "$@"; do
    [[ "${!name}" =~ ^[A-Za-z0-9._-]+$ ]] || fail "$name may only hold letters, digits, '.', '-' and '_'."
  done
}

# One deploy at a time: two runs side by side would upload over each other, and
# the Turkish one deletes with rsync --delete. The lock lives as long as the shell.
take_deploy_lock() {
  need_tool flock
  mkdir -p "$ROOT/dist"
  exec 9> "$ROOT/dist/.deploy.lock"
  flock -n 9 || fail "another deploy is running."
}

# The source is pinned by origin/main; the dependencies by the lockfile. Install
# exactly what it names, so this machine builds what CI built.
install_exact_dependencies() {
  node -e '
    const [major, minor] = process.versions.node.split(".").map(Number);
    if (major < 22 || (major === 22 && minor < 18)) process.exit(1);
  ' || fail "Node $(node --version) is too old, 22.18 or newer is needed."
  npm ci --legacy-peer-deps
}

# Only what is merged and on GitHub goes live: main, nothing uncommitted,
# nothing untracked in the source, and exactly the commit of origin/main.
require_released_main() {
  local branch
  branch="$(git rev-parse --abbrev-ref HEAD)"
  [ "$branch" = "main" ] || fail "this is branch '$branch', only main is deployed."
  git diff --quiet && git diff --cached --quiet || fail "there are uncommitted changes."
  [ -z "$(git ls-files --others --exclude-standard -- src public public-tr scripts angular.json package.json)" ] \
    || fail "there are untracked files in the source."
  git fetch --quiet origin main
  [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] \
    || fail "local main is not origin/main; pull or push first."
}

# The bundle name changes with every build: the live page has to name the one
# just built, or the upload did not land. $1 site URL, $2 built index.html, $3 lang.
check_live() {
  local url="$1" index="$2" lang="$3" body built asset
  body="$(curl -fsS --retry 3 --retry-delay 5 "$url")"
  grep -q "<html lang=\"$lang\"" <<<"$body" || fail "$url does not answer in '$lang'."
  built="$(grep -m1 -oE 'main-[A-Za-z0-9]+\.js' "$index" || true)"
  asset="$(grep -m1 -oE 'main-[A-Za-z0-9]+\.js' <<<"$body" || true)"
  if [ -z "$built" ] || [ "$asset" != "$built" ]; then
    fail "$url serves '${asset}', this build is '${built}'."
  fi
  curl -fsS -o /dev/null "${url}${asset}"
  echo "$url is up and serving ${asset}."
}
