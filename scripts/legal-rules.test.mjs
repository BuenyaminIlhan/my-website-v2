// Pins the rules of the legal check (scripts/lib/legal-rules.mjs): each rule reports one error with page and cause.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AXE_TAGS, checkAxe, checkLegalLinks, checkOrigins, checkStorage, checkWords, expectedLegalPaths, isBarePage } from './lib/legal-rules.mjs';

const routes = JSON.parse(readFileSync(new URL('../src/app/i18n/routes.json', import.meta.url), 'utf8'));

test('the legal pages are those of the language of the page', () => {
  assert.deepEqual(expectedLegalPaths(routes, '/', 'de'), { lang: 'de', legal: '/legal-notice/', privacy: '/privacy-policy/' });
  assert.deepEqual(expectedLegalPaths(routes, '/en/services/', 'de'), { lang: 'en', legal: '/en/legal-notice/', privacy: '/en/privacy-policy/' });
  assert.deepEqual(expectedLegalPaths(routes, '/blog/', 'tr'), { lang: 'tr', legal: '/kunye/', privacy: '/gizlilik-politikasi/' });
});

test('a footer without a legal link gives one error naming the page and the missing path', () => {
  const expected = expectedLegalPaths(routes, '/', 'de');
  assert.deepEqual(checkLegalLinks('/', ['/legal-notice', '/privacy-policy/'], expected), []);
  assert.deepEqual(checkLegalLinks('/blog/', ['/legal-notice/'], expected), ['/blog/: the footer has no link to /privacy-policy/']);
});

test('a request to a foreign host gives one error naming the host; own origin and data URLs pass', () => {
  const urls = [
    'http://127.0.0.1:4000/main.js', 'data:image/svg+xml,x', 'blob:http://127.0.0.1:4000/1', 'about:blank',
    'https://fonts.googleapis.com/css2?family=Inter', 'https://fonts.googleapis.com/css2?family=Roboto',
  ];
  assert.deepEqual(checkOrigins('/', urls, '127.0.0.1:4000'), ['/: a request goes to the foreign host fonts.googleapis.com']);
  assert.deepEqual(checkOrigins('/', urls.slice(0, 4), '127.0.0.1:4000'), []);
});

test('a cookie or a storage entry gives one error each', () => {
  assert.deepEqual(checkStorage('/', { cookies: [], local: [], session: [] }), []);
  assert.deepEqual(
    checkStorage('/', { cookies: ['sid'], local: ['theme'], session: ['x'] }),
    ['/: sets cookies (sid)', '/: writes to localStorage (theme)', '/: writes to sessionStorage (x)'],
  );
});

test('axe: serious and critical are errors, moderate and minor only warnings', () => {
  const result = checkAxe('/', [
    { id: 'color-contrast', impact: 'serious', help: 'Contrast', nodes: 2 },
    { id: 'label', impact: 'critical', help: 'Label', nodes: 1 },
    { id: 'region', impact: 'moderate', help: 'Region', nodes: 3 },
  ]);
  assert.deepEqual(result.errors, ['/: axe color-contrast (serious), Contrast, 2 element(s)', '/: axe label (critical), Label, 1 element(s)']);
  assert.equal(result.warnings.length, 1);
  assert.ok(AXE_TAGS.includes('wcag22aa'));
});

test('unprovable claims in the visible text give one error each', () => {
  assert.deepEqual(checkWords('/', 'Wir sind rechtssicher und DSGVO-konform.'), [
    '/: contains the forbidden claim /DSGVO-konform/i',
    '/: contains the forbidden claim /rechtssicher/i',
  ]);
  assert.deepEqual(checkWords('/', 'Hosting bei IONOS, Server in Deutschland'), ['/: contains the forbidden claim /Server\\s+in\\s+Deutschland/i']);
  assert.deepEqual(checkWords('/', 'Keine Cookies, kein Tracking.'), []);
});

test('only a page closed to search engines may go without a footer (the scene stand)', () => {
  assert.equal(isBarePage(routes, '/szene/'), true);
  assert.equal(isBarePage(routes, '/legal-notice/'), false);
  assert.equal(isBarePage(routes, '/'), false);
});
