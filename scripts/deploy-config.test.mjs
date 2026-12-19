// Pins the deploy of both sites and the redirects for the former softlyx.tr addresses.
// Plain text checks on the local deploy scripts, the CI workflow and the server files.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

/* The 20 addresses of the live sitemap of the former softlyx.tr, measured on 2026-12-18.
   Each one must still answer: as a page of the new Turkish build, or as a 301. */
const OLD_TR_PATHS = [
  '/', '/en', '/kunye', '/en/legal-notice', '/gizlilik-politikasi', '/en/privacy-policy', '/blog',
  '/web-sitesi-yaptirma', '/en/website-development', '/web-uygulamasi-gelistirme', '/en/web-app-development',
  '/web-sitesi-optimizasyonu', '/en/website-optimisation', '/her-sey-dahil-paket', '/en/care-free-package',
  '/manisa-web-tasarim', '/izmir-web-tasarim', '/hizmet-bolgeleri',
  '/blog/esnaf-icin-web-sitesi-maliyeti', '/blog/web-sitesi-yenileme-5-isaret',
];

/* Where the paths without a Turkish page go (plan, decisions). */
const MOVED = {
  '/blog': '/',
  '/hizmet-bolgeleri': '/',
  '/blog/esnaf-icin-web-sitesi-maliyeti': '/web-sitesi-yaptirma/',
  '/blog/web-sitesi-yenileme-5-isaret': '/web-sitesi-optimizasyonu/',
};

const routes = JSON.parse(read('src/app/i18n/routes.json'));
const turkishPaths = new Set(
  Object.values(routes.pages).flatMap((slugs) => (slugs.tr === undefined ? [] : [slugs.tr === '' ? '/' : `/${slugs.tr}`])),
);
const nginx = read('deploy/nginx/softlyx-tr-redirects.conf');
const caddy = read('deploy/caddy/softlyx.tr.Caddyfile');
const ci = read('.github/workflows/ci.yml');
const common = read('scripts/deploy/common.sh');
const tr = read('scripts/deploy/tr.sh');
const de = read('scripts/deploy/de.sh');
const all = read('scripts/deploy/all.sh');
const sweep = read('scripts/deploy/sweep-de.sh');
const pkg = JSON.parse(read('package.json'));

test('every former softlyx.tr address is a page of the new build or moves with a 301', () => {
  const english = OLD_TR_PATHS.filter((path) => path === '/en' || path.startsWith('/en/'));
  const turkish = OLD_TR_PATHS.filter((path) => !english.includes(path));
  for (const path of turkish) {
    assert.ok(turkishPaths.has(path) || path in MOVED, `${path} is neither a page nor moved`);
  }
  // English lives on softlyx.de only; its slugs there are the same.
  for (const path of english) {
    const slug = path.replace(/^\/en\/?/, '');
    assert.equal(routes.pages[Object.keys(routes.pages).find((key) => (routes.pages[key].en ?? null) === slug)]?.en, slug, path);
  }
});

test('nginx and Caddy carry the same redirects', () => {
  for (const [from, to] of Object.entries(MOVED)) {
    const target = `https://softlyx.tr${to}`;
    assert.match(nginx, new RegExp(`location ~ \\^${from.replaceAll('/', '\\/')}\\/\\?\\$ \\{ return 301 ${target};`), `nginx ${from}`);
    assert.match(caddy, new RegExp(`path ${from} ${from}/\\s*\\n\\s*redir @\\S+ ${target} permanent`), `Caddy ${from}`);
  }
  // Two rules each: /en itself, and its sub pages without a doubled slash.
  assert.ok(nginx.includes('location ~ ^/en/?$ { return 301 https://softlyx.de/en/; }'), 'nginx English home');
  // No CR or LF from the decoded path may reach the Location header.
  assert.ok(nginx.includes('location ~ ^/en/([^\\r\\n]+?)/?$ { return 301 https://softlyx.de/en/$1/; }'), 'nginx English pages');
  assert.ok(caddy.includes('@english_home path_regexp english_home ^/en/?$'), 'Caddy English home');
  assert.ok(caddy.includes('redir @english_home https://softlyx.de/en/ permanent'), 'Caddy English home target');
  assert.ok(caddy.includes('@english path_regexp english ^/en/(.+?)/?$'), 'Caddy English pages');
  assert.ok(caddy.includes('redir @english https://softlyx.de/en/{re.english.1}/ permanent'), 'Caddy English pages target');
});

test('softlyx.tr deploys first, from its own build, and softlyx.de only after it', () => {
  assert.equal(pkg.scripts.deploy, 'bash scripts/deploy/all.sh');
  assert.equal(pkg.scripts['deploy:tr'], 'bash scripts/deploy/tr.sh');
  assert.equal(pkg.scripts['deploy:de'], 'bash scripts/deploy/de.sh');
  assert.match(all, /^set -euo pipefail$/m, 'a failed Turkish deploy stops the German one');
  const trAt = all.indexOf('tr.sh"');
  const deAt = all.indexOf('de.sh"');
  assert.ok(trAt > 0 && deAt > trAt, 'tr before de');
  assert.match(tr, /^npm run build:tr$/m);
  assert.match(tr, /^TARGET="\$\{TR_SSH_USER\}@\$\{TR_SSH_HOST\}"$/m);
  assert.match(tr, /^OUT="dist\/softlyx-tr\/browser"$/m);
  assert.match(de, /^OUT="dist\/my-website-v2\/browser"$/m);
});

test('only released main goes live, and credentials come from the environment', () => {
  for (const [name, script] of [['tr', tr], ['de', de]]) {
    assert.match(script, /^source "\$\(dirname "\$\{BASH_SOURCE\[0\]\}"\)\/common\.sh"$/m, name);
    const gate = script.indexOf('require_released_main');
    assert.ok(gate > 0 && gate < script.indexOf('npm run build'), `${name} checks main before building`);
  }
  assert.match(common, /\[ "\$branch" = "main" \]/);
  assert.match(common, /git diff --quiet && git diff --cached --quiet/);
  assert.match(common, /"\$\(git rev-parse HEAD\)" = "\$\(git rev-parse origin\/main\)"/);
  assert.match(tr, /need_env TR_SSH_HOST TR_SSH_USER TR_SSH_KEY_FILE/);
  assert.match(tr, /need_plain TR_SSH_HOST TR_SSH_USER/);
  assert.match(de, /need_plain DE_SFTP_HOST DE_SFTP_USER/);
  // lftp must not accept an unknown host key: the password would go to it.
  assert.doesNotMatch(de, /auto-confirm/);
  assert.match(de, /need_env DE_SFTP_HOST DE_SFTP_USER/);
  // The password is asked for or read by lftp itself, never passed on a command line.
  assert.match(de, /--env-password/);
  assert.doesNotMatch(de, /-u "?\$DE_SFTP_USER"?,/);
  for (const script of [common, tr, de, all]) {
    assert.doesNotMatch(script, /password\s*=|PASS=|webspace-data\.io|@softlyx\./i);
  }
});

test('the deploy scripts are valid bash', () => {
  const dir = new URL('./deploy/', import.meta.url);
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.sh'))) {
    execFileSync('bash', ['-n', new URL(file, dir).pathname]);
  }
});

test('GitHub only checks: no upload, no server secrets, pinned actions', () => {
  assert.ok(!existsSync(new URL('../.github/workflows/deploy.yml', import.meta.url)), 'deploy workflow is gone');
  assert.doesNotMatch(ci, /secrets\.|rsync|lftp|sftp|ssh /i);
  assert.match(ci, /^permissions:\n {2}contents: read$/m);
  assert.match(ci, /run: npm run build$/m);
  assert.match(ci, /run: npm run build:tr$/m);
  const uses = [...ci.matchAll(/uses: (\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length >= 2, 'expected checkout and setup-node');
  for (const action of uses) assert.match(action, /@[0-9a-f]{40}$/, action);
});

test('the nginx file only adds locations, so the live headers stay as they are', () => {
  const lines = nginx.split('\n').filter((line) => line.trim() !== '' && !line.startsWith('#'));
  for (const line of lines) assert.match(line, /^location (~ \^\S+|= \S+) \{ return (301 https:\/\/softlyx\.(tr|de)\/\S*|404); \}$/, line);
  assert.doesNotMatch(nginx, /server|add_header|include|root /);
});

test('the German fallback page never answers on softlyx.tr', () => {
  assert.ok(nginx.includes('location = /index.csr.html { return 404; }'), 'nginx');
  assert.match(caddy, /@csr path \/index\.csr\.html\s*\n\s*handle @csr \{\s*\n\s*error 404/, 'Caddy');
});

test('the Turkish upload is guarded and checks that it landed', () => {
  const guard = tr.indexOf('tr-guard.sh" "$OUT" || fail');
  const upload = tr.indexOf('rsync -az');
  assert.ok(guard > 0 && upload > guard, 'the guard runs before the upload and stops it');
  assert.match(tr, /--delete --delay-updates --delete-delay --chmod=D755,F644/);
  assert.match(tr, /--exclude='index\.csr\.html' --exclude='\/\.well-known\/'/, 'excluded from the upload');
  assert.match(tr, /StrictHostKeyChecking=yes/);
  assert.match(tr, /check_live "https:\/\/softlyx\.tr\/" "\$OUT\/index\.html" tr$/m);
  assert.match(de, /check_live "https:\/\/softlyx\.de\/" "\$OUT\/index\.html" de$/m);
  // The redirects sit in an include on the VPS: each deploy checks they still answer.
  assert.ok(tr.indexOf('expect_status /blog 301 https://softlyx.tr/') > tr.indexOf('check_live'), 'redirects checked after the upload');
  assert.match(tr, /^expect_status \/en\/ 301 https:\/\/softlyx\.de\/en\/$/m);
  assert.match(tr, /^expect_status \/index\.csr\.html 404$/m);
  assert.match(common, /built="\$\(grep -m1 -oE 'main-\[A-Za-z0-9\]\+\\\.js' "\$index" \|\| true\)"/, 'health check compares with the build');
});

test('the Turkish upload only ever uses the pinned deploy key on the site directory', () => {
  assert.match(tr, /SSH=\(ssh -o IdentitiesOnly=yes -o IdentityAgent=none -i "\$TR_SSH_KEY_FILE" -o StrictHostKeyChecking=yes -o BatchMode=yes -o ConnectTimeout=20\)/);
  const shellProbe = tr.indexOf('"${SSH[@]}" "$TARGET" echo "$marker" 2> /dev/null');
  const listing = tr.indexOf('rsync --list-only');
  const build = tr.indexOf('npm run build:tr');
  const upload = tr.indexOf('rsync -az');
  assert.ok(shellProbe > 0 && listing > shellProbe && build > listing && upload > build, 'probes run before build and upload');
  // Judged by stdout, not by the exit code.
  assert.match(tr, /if grep -qF "\$marker" <<<"\$probe"; then\n {2}fail "the deploy key opens a shell/, 'a working shell stops the deploy');
  assert.match(tr, /index\\\.html\$' <<<"\$listing" \|\| fail/);
  assert.match(tr, /-e "\$\{SSH\[\*\]\}" \\\n {2}"\$OUT\/" "\$TARGET:\/"/);
});

test('one deploy at a time, with exactly the locked dependencies', () => {
  assert.match(common, /flock -n 9 \|\| fail/);
  assert.match(common, /npm ci --legacy-peer-deps/);
  assert.match(common, /major < 22 \|\| \(major === 22 && minor < 18\)/);
  for (const [name, script] of [['tr', tr], ['de', de]]) {
    const lock = script.indexOf('take_deploy_lock');
    const gate = script.indexOf('require_released_main');
    const install = script.indexOf('install_exact_dependencies');
    assert.ok(lock > 0 && gate > lock && install > gate && script.indexOf('npm run build') > install, name);
  }
});

const runGuard = (files) => {
  const dir = mkdtempSync(join(tmpdir(), 'tr-guard-'));
  for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);
  return spawnSync('bash', [new URL('./deploy/tr-guard.sh', import.meta.url).pathname, dir], { encoding: 'utf8' });
};

test('the Turkish guard refuses the German seat and euro, and lets lira through', () => {
  assert.equal(runGuard({ 'index.html': '<p>Aylık ₺14.000 tasarruf, 1.000 TL</p>' }).status, 0);
  for (const text of ['Siegburg', '40 €', '40 Euro', '40 EUR', '40 euros', '40 avro']) {
    assert.equal(runGuard({ 'index.html': `<p>${text}</p>` }).status, 1, text);
  }
  assert.equal(runGuard({ 'sitemap.xml': '<loc>Siegburg</loc>' }).status, 1, 'xml');
  assert.equal(runGuard({ 'manifest.webmanifest': '{"name":"40 €"}' }).status, 1, 'manifest');
  // The bundles carry every language and the German fallback is never served.
  assert.equal(runGuard({ 'main-abc.js': 'Siegburg €', 'index.csr.html': 'Siegburg' }).status, 0);
  // Words that only contain the letters stay allowed.
  assert.equal(runGuard({ 'index.html': '<p>Europa, Eurasya, neurology</p>' }).status, 0);
});

test('the bundle sweep runs locally, behind the same gate as the deploys', () => {
  // What the sweep deletes, and when it refuses, is tested by behaviour in sweep-core.test.mjs.
  assert.equal(pkg.scripts['sweep:de'], 'bash scripts/deploy/sweep-de.sh');
  assert.ok(!existsSync(new URL('../.github/workflows/server-cleanup.yml', import.meta.url)), 'the GitHub cleanup is gone');
  const gate = ['take_deploy_lock', 'require_released_main', 'install_exact_dependencies', 'npm run test:sweep', 'npm run build', 'sweep-core.sh" "$DIR"']
    .map((step) => sweep.indexOf(step));
  assert.ok(gate.every((at, i) => at > 0 && (i === 0 || at > gate[i - 1])), `gate in order ${gate}`);
  assert.match(sweep, /sweep-core\.sh" "\$DIR" < \/dev\/tty \|\| core_ok=0$/m, 'the confirmation comes from the owner at the terminal');
  const core = read('scripts/deploy/sweep-core.sh');
  for (const script of [sweep, core]) assert.doesNotMatch(script, /auto-confirm/);
  assert.match(core, /open --env-password -u \$DE_SFTP_USER/);
});

test('no workflow carries server credentials any more', () => {
  const dir = new URL('../.github/workflows/', import.meta.url);
  for (const file of readdirSync(dir)) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), 'utf8'), /secrets\.|lftp|rsync|sftp/i, file);
  }
});

test('softlyx.de sends the security headers from .htaccess, behind a mod_headers guard', () => {
  const block = /<IfModule mod_headers\.c>([\s\S]*?)<\/IfModule>/.exec(read('public/.htaccess'));
  assert.ok(block, 'no mod_headers block in .htaccess');
  const headers = block[1];
  assert.match(headers, /Header always set Strict-Transport-Security "max-age=\d+"/);
  assert.match(headers, /Header always set Referrer-Policy "/);
  assert.match(headers, /Header always set X-Content-Type-Options "nosniff"/);
  assert.match(headers, /Header always set Permissions-Policy "/);
  const csp = /Header always set Content-Security-Policy "([^"]*)"/.exec(headers);
  assert.ok(csp, 'no enforced Content-Security-Policy');
  for (const part of ["frame-ancestors 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"]) {
    assert.ok(csp[1].includes(part), `CSP lacks ${part}`);
  }
});
