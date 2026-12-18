// Pins the deploy of both sites and the redirects for the former softlyx.tr addresses.
// Plain text checks: the workflow and the server files are not code this repository runs.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
const nginx = read('deploy/nginx/softlyx.tr.conf');
const caddy = read('deploy/caddy/softlyx.tr.Caddyfile');
const workflow = read('.github/workflows/deploy.yml');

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

test('softlyx.tr deploys first, from its own build, and softlyx.de waits for it', () => {
  assert.match(workflow, /^ {2}deploy-tr:$/m);
  assert.match(workflow, /run: npm run build:tr/);
  assert.match(workflow, /dist\/softlyx-tr\/browser\/ "\$\{SSH_USER\}@\$\{SSH_HOST\}:\/"/);
  assert.match(workflow, /^ {2}build-and-deploy:\n {4}needs: deploy-tr$/m);
});

test('every action in the deploy workflow is pinned to a commit', () => {
  const uses = [...workflow.matchAll(/uses: (\S+)/g)].map((match) => match[1]);
  assert.ok(uses.length >= 4, 'expected both jobs to use checkout and setup-node');
  for (const action of uses) assert.match(action, /@[0-9a-f]{40}$/, action);
});

test('the German fallback page never answers on softlyx.tr', () => {
  assert.ok(nginx.includes('location = /index.csr.html { return 404; }'), 'nginx');
  assert.match(caddy, /@csr path \/index\.csr\.html\s*\n\s*handle @csr \{\s*\n\s*error 404/, 'Caddy');
});

test('the Turkish upload is guarded, one deploy at a time, and checks that it landed', () => {
  assert.match(workflow, /^concurrency:\n {2}group: deploy-production\n {2}cancel-in-progress: false$/m);
  const tr = workflow.slice(workflow.indexOf('  deploy-tr:'), workflow.indexOf('  build-and-deploy:'));
  const guard = tr.indexOf('Refuse a German seat or a euro amount');
  const upload = tr.indexOf('Deploy via rsync over SSH');
  assert.ok(guard > 0 && upload > guard, 'the guard runs before the upload');
  for (const word of ['Siegburg', '€', 'euros?', 'EURs?', 'avro']) assert.ok(tr.includes(word), word);
  assert.match(tr, /grep -rliE/, 'the guard ignores case');
  assert.match(tr, /--exclude='index\.csr\.html' --exclude='\/\.well-known\/'/, 'excluded from the upload');
  assert.match(tr, /built="\$\(grep -m1 -oE 'main-\[A-Za-z0-9\]\+\\\.js' dist\/softlyx-tr\/browser\/index\.html\)"/, 'health check compares with the build');
});
