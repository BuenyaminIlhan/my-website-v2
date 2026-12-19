/**
 * Legal check: loads every prerendered page of a built site in a real browser, without a click, and fails on
 * what must never go live: a footer without the legal links, a request to a foreign host, a cookie or browser
 * storage, a serious accessibility error (axe-core), an unprovable claim. Rules: scripts/lib/legal-rules.mjs.
 *
 *   npm run test:legal              both builds as they are (dist from `npm run build` and `npm run build:tr`)
 *   npm run test:legal:all          builds both sites once more with EVERY release switch on (features.json is
 *                                   swapped for the build and restored), so pages behind switches are checked too
 *   node scripts/legal-check.mjs de|tr [--all-on] [--self-test]
 *   --self-test                     plants a Google Fonts link and expects the run to fail (exit 0 = the check bites)
 *
 * Browser: Chrome (CHROME_PATH, the usual places, else the newest Playwright Chromium); when Chrome cannot start
 * with its sandbox (Ubuntu 23.10+ blocks it), Firefox through geckodriver, as the layout guard does. The sandbox is
 * never switched off. Cookies: the server of this script sends none, so the page can only set them itself
 * (document.cookie). Exit 1 on a finding, 2 when it could not run. It only reads.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { homedir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome, startChrome } from './lib/browser-chrome.mjs';
import { findFirefox, startFirefox } from './lib/browser-firefox.mjs';
import { AXE_TAGS, checkAxe, checkLegalLinks, isBarePage, checkOrigins, checkStorage, checkWords, expectedLegalPaths } from './lib/legal-rules.mjs';
import { guardCleanup, installSignalHandlers } from './lib/run-cleanup.mjs';
import { fileFor } from './lib/static-server.mjs';
import { readSites, siteById } from './site-config-reader.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FEATURES = join(root, 'src/app/config/features.json');
const SETTLE_MS = 2000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const FOREIGN_LINK = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter">';

function findBrowser() {
  const found = findChrome(process.env);
  if (found) return found;
  const cache = join(homedir(), '.cache/ms-playwright');
  const newest = existsSync(cache)
    ? readdirSync(cache).filter((n) => /^chromium-\d+$/.test(n)).sort((a, b) => Number(a.slice(9)) - Number(b.slice(9))).pop()
    : undefined;
  const bin = newest && readdirSync(join(cache, newest)).map((d) => join(cache, newest, d, 'chrome')).find(existsSync);
  if (!bin) throw new Error('No Chrome found. Set CHROME_PATH or run: npx --yes playwright install chromium');
  return bin;
}

/** Every page of the build as a URL path: one index.html per folder, the 404 page left out. */
function pagesOf(dir) {
  const walk = (current) => readdirSync(current).flatMap((name) => {
    const path = join(current, name);
    if (statSync(path).isDirectory()) return walk(path);
    return name === 'index.html' ? [current] : [];
  });
  return walk(dir)
    .map((folder) => `/${folder.slice(dir.length + 1)}/`.replace(/^\/\/$/, '/'))
    .filter((p) => p !== '/404/')
    .sort();
}

/** Static server for the build folder; with `plant`, the home page gets a foreign stylesheet link (self-test). */
function serve(dir, plant) {
  const server = createServer((req, res) => {
    const file = fileFor(dir, req.url ?? '/');
    const missing = join(dir, '404', 'index.html');
    const body = file ?? (existsSync(missing) ? missing : null);
    const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[extname(body ?? '')];
    let data = body ? readFileSync(body) : Buffer.from('not found');
    if (plant && body === join(dir, 'index.html')) data = Buffer.from(data.toString('utf8').replace('</head>', `${FOREIGN_LINK}</head>`));
    res.writeHead(file ? 200 : 404, { 'content-type': type ?? 'application/octet-stream' });
    res.end(data);
  });
  return new Promise((done, fail) => {
    server.once('error', fail);
    server.listen(0, '127.0.0.1', () => done({
      host: `127.0.0.1:${server.address().port}`,
      close: () => new Promise((r) => { server.closeAllConnections(); server.close(r); }),
    }));
  });
}

/* What the page shows after loading, read in the page itself. */
const PROBE = `(() => {
  const visible = (el) => el.getClientRects().length > 0;
  const own = (href) => { try { return new URL(href, location.href); } catch { return null; } };
  const footer = [...document.querySelectorAll('footer a[href]')].filter(visible)
    .map((a) => own(a.getAttribute('href'))).filter((u) => u && u.host === location.host).map((u) => u.pathname);
  /* Links that only name a page (canonical, hreflang alternate) load nothing; preconnect and prefetch do connect. */
  const names = /^(canonical|alternate|next|prev|author|me|license|help)$/;
  const tags = [...document.querySelectorAll('link[href], script[src], img[src], iframe[src], source[src], video[src], audio[src], embed[src], object[data]')]
    .filter((el) => el.localName !== 'link' || !names.test(el.getAttribute('rel') ?? ''))
    .map((el) => el.getAttribute('href') ?? el.getAttribute('src') ?? el.getAttribute('data'));
  const requests = performance.getEntriesByType('resource').map((e) => e.name);
  return {
    footer, urls: [...tags, ...requests],
    cookies: document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter(Boolean),
    local: Object.keys(localStorage), session: Object.keys(sessionStorage),
    text: document.body.innerText,
  };
})()`;

/* axe-core runs asynchronously; Firefox's evaluate is synchronous, so the result is parked on window and polled. */
const AXE_START = (source) => `(() => { ${source}
  window.__axe = null;
  axe.run(document, { runOnly: { type: 'tag', values: ${JSON.stringify(AXE_TAGS)} } })
    .then((r) => { window.__axe = r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, first: String(v.nodes[0]?.target ?? '') })); })
    .catch((e) => { window.__axe = [{ id: 'axe-failed', impact: 'critical', help: String(e), nodes: 0 }]; });
  return true; })()`;

async function runAxe(browser, source) {
  await browser.evaluate(AXE_START(source));
  for (let i = 0; i < 120; i++) {
    const result = await browser.evaluate('window.__axe');
    if (result) return result;
    await sleep(250);
  }
  throw new Error('axe-core did not finish');
}

async function checkSite(browser, siteId, dir, routes, plant) {
  const server = await serve(dir, plant);
  guardCleanup.add(() => server.close());
  const axeSource = readFileSync(join(root, 'node_modules/axe-core/axe.min.js'), 'utf8');
  const errors = [];
  const warnings = [];
  const pages = pagesOf(dir);
  try {
    await browser.setViewport(1280, 900);
    for (const path of pages) {
      await browser.open(`http://${server.host}${path}`);
      await sleep(SETTLE_MS);
      for (let i = 0; i < 20 && (await browser.evaluate('document.readyState')) !== 'complete'; i++) await sleep(250);
      const seen = await browser.evaluate(PROBE);
      let axe = checkAxe(path, await runAxe(browser, axeSource));
      /* Entrance animations still running read as low contrast: a finding counts only if it stays after a second look. */
      if (axe.errors.length) {
        await sleep(SETTLE_MS);
        axe = checkAxe(path, await runAxe(browser, axeSource));
      }
      errors.push(
        ...(isBarePage(routes, path) ? [] : checkLegalLinks(path, seen.footer, expectedLegalPaths(routes, path.replace(/\/$/, '') || '/', siteId))),
        ...checkOrigins(path, seen.urls, server.host),
        ...checkStorage(path, { cookies: seen.cookies, local: seen.local, session: seen.session }),
        ...axe.errors,
        ...checkWords(path, seen.text),
      );
      warnings.push(...axe.warnings);
    }
  } finally {
    await server.close();
  }
  return { pages: pages.length, errors, warnings };
}

/** Builds a site once with every release switch on, into dist/legal-all-on-<id>; features.json is restored afterwards. */
function buildAllOn(siteId) {
  const original = readFileSync(FEATURES, 'utf8');
  const restore = () => writeFileSync(FEATURES, original);
  guardCleanup.add(restore);
  const all = Object.fromEntries(Object.keys(JSON.parse(original)).map((key) => [key, true]));
  const out = `dist/legal-all-on-${siteId}`;
  try {
    writeFileSync(FEATURES, `${JSON.stringify(all, null, 2)}\n`);
    const config = siteId === 'tr' ? ['--configuration', 'production,site-tr'] : [];
    execFileSync('npx', ['ng', 'build', ...config, '--output-path', out], { cwd: root, stdio: 'inherit' });
  } finally {
    restore();
  }
  return join(root, out, 'browser');
}

async function launch() {
  try {
    return await startChrome(findBrowser());
  } catch (chromeError) {
    const firefox = findFirefox(process.env);
    if (!firefox) throw chromeError;
    return startFirefox(firefox, process.env);
  }
}

async function main() {
  const args = process.argv.slice(2);
  const ids = args.filter((a) => !a.startsWith('--'));
  const sites = readSites();
  const siteIds = ids.length ? ids : Object.keys(sites);
  const allOn = args.includes('--all-on');
  const selfTest = args.includes('--self-test');
  const routes = JSON.parse(readFileSync(join(root, 'src/app/i18n/routes.json'), 'utf8'));
  const browser = await launch();
  guardCleanup.add(() => browser.close());
  let failed = false;
  console.log(`Legal check: ${browser.name}${allOn ? ', all release switches on' : ''}${selfTest ? ', self-test' : ''}`);
  for (const siteId of siteIds) {
    const dir = allOn ? buildAllOn(siteId) : join(root, siteById(sites, siteId).outDir);
    if (!existsSync(join(dir, 'index.html'))) throw new Error(`${dir}: no build there. Run the build of ${siteId} first.`);
    const { pages, errors, warnings } = await checkSite(browser, siteId, dir, routes, selfTest);
    console.log(`${siteId}: ${pages} page(s), ${errors.length} error(s), ${warnings.length} warning(s)`);
    for (const w of warnings) console.log(`  ~ ${w}`);
    for (const e of errors) console.error(`  - ${e}`);
    if (errors.length) failed = true;
  }
  await browser.close();
  if (selfTest) {
    console.log(failed ? 'Self-test passed: the planted foreign stylesheet was reported.' : 'SELF-TEST FAILED: the planted foreign stylesheet was not reported.');
    process.exitCode = failed ? 0 : 1;
  } else {
    process.exitCode = failed ? 1 : 0;
  }
}

installSignalHandlers(guardCleanup);
try {
  await main();
} catch (error) {
  console.error(`legal check: ${error.message}`);
  process.exitCode = 2;
} finally {
  await guardCleanup.run();
}
