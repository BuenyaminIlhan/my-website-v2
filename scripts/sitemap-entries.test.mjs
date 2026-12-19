/**
 * Pins the entries of the sitemaps of both sites. The generator (generate-sitemap.mjs)
 * writes them after each build; these cases run without a build.
 *
 *   node --test scripts/sitemap-entries.test.mjs
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readSites } from './site-config-reader.mjs';
import { entriesFor, sitemapEntries, sitemapXml, urlOf } from './lib/sitemap-entries.mjs';

const sites = readSites();
const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const routes = read('src/app/i18n/routes.json');
const registry = read('src/app/blog/blog-registry.json');
const META = { lastmod: '2026-12-18', changefreq: 'monthly', priority: '0.9' };
const hrefs = (entry) => Object.fromEntries(entry.alternates.map((a) => [a.hreflang, a.href]));

test('builds each address on the site of its language, the default language without a prefix', () => {
  assert.equal(urlOf(sites, 'de', ''), 'https://softlyx.de/');
  assert.equal(urlOf(sites, 'en', ''), 'https://softlyx.de/en/');
  assert.equal(urlOf(sites, 'en', 'legal-notice'), 'https://softlyx.de/en/legal-notice/');
  assert.equal(urlOf(sites, 'tr', ''), 'https://softlyx.tr/');
  assert.equal(urlOf(sites, 'tr', 'kunye'), 'https://softlyx.tr/kunye/');
  assert.throws(() => urlOf(sites, 'fr', ''), /no site serves the language "fr"/);
});

test('lists a page once per language of the built site, with every language of both sites', () => {
  const slugs = routes.pages['anfrage-assistent'];
  const de = entriesFor(sites, 'de', slugs, META);
  assert.deepEqual(de.map((e) => e.loc), ['https://softlyx.de/anfrage-assistent/', 'https://softlyx.de/en/enquiry-assistant/']);
  assert.deepEqual(de[0].alternates.map((a) => a.hreflang), ['de', 'en', 'tr', 'x-default']);
  assert.deepEqual(hrefs(de[1]), {
    de: 'https://softlyx.de/anfrage-assistent/',
    en: 'https://softlyx.de/en/enquiry-assistant/',
    tr: 'https://softlyx.tr/talep-asistani/',
    'x-default': 'https://softlyx.de/anfrage-assistent/',
  });
  const tr = entriesFor(sites, 'tr', slugs, META);
  assert.deepEqual(tr.map((e) => e.loc), ['https://softlyx.tr/talep-asistani/']);
  assert.deepEqual(hrefs(tr[0]), hrefs(de[1]));
});

test('points x-default at the page itself where there is no German one', () => {
  const [manisa] = entriesFor(sites, 'tr', routes.pages['manisa-web-tasarim'], META);
  assert.deepEqual(manisa.alternates, [
    { hreflang: 'tr', href: 'https://softlyx.tr/manisa-web-tasarim/' },
    { hreflang: 'x-default', href: 'https://softlyx.tr/manisa-web-tasarim/' },
  ]);
  assert.deepEqual(entriesFor(sites, 'de', routes.pages['manisa-web-tasarim'], META), []);
});

test('the sitemap of softlyx.tr holds only Turkish pages, without blog, 404 and German-only pages', () => {
  const entries = sitemapEntries({ routes, registry, sites, siteId: 'tr', today: '2026-12-18' });
  assert.ok(entries.every((e) => e.loc.startsWith('https://softlyx.tr/')));
  const locs = entries.map((e) => e.loc);
  assert.ok(locs.includes('https://softlyx.tr/'));
  assert.ok(locs.includes('https://softlyx.tr/gizlilik-politikasi/'));
  assert.ok(locs.includes('https://softlyx.tr/balikesir-yazilim-firmasi/'));
  assert.equal(locs.some((l) => /\/(404|blog)\//.test(l)), false);
  // Home, legal, privacy, four services, three solutions, check, software, references, seven cities.
  assert.equal(entries.length, 20);
});

test('the sitemap of softlyx.de keeps its pages and only gains the Turkish alternates', () => {
  const entries = sitemapEntries({ routes, registry, sites, siteId: 'de', today: '2026-12-18' });
  assert.ok(entries.every((e) => e.loc.startsWith('https://softlyx.de/')));
  assert.equal(entries.filter((e) => e.loc.includes('/blog/')).length, 3);
  const home = entries.find((e) => e.loc === 'https://softlyx.de/');
  assert.deepEqual(hrefs(home), {
    de: 'https://softlyx.de/', en: 'https://softlyx.de/en/', tr: 'https://softlyx.tr/', 'x-default': 'https://softlyx.de/',
  });
  const crafts = entries.find((e) => e.loc === 'https://softlyx.de/website-fuer-handwerker/');
  assert.deepEqual(Object.keys(hrefs(crafts)), ['de', 'x-default']);
});

test('writes one <url> per entry with its alternates', () => {
  const xml = sitemapXml(entriesFor(sites, 'tr', routes.pages.home, { lastmod: '2026-12-18', changefreq: 'weekly', priority: '1.0' }));
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset /);
  assert.equal((xml.match(/<url>/g) ?? []).length, 1);
  assert.match(xml, /<loc>https:\/\/softlyx\.tr\/<\/loc>\n {4}<xhtml:link rel="alternate" hreflang="de" href="https:\/\/softlyx\.de\/"\/>/);
  assert.match(xml, /<priority>1\.0<\/priority>\n {2}<\/url>\n<\/urlset>\n$/);
});

/* Pages behind a release switch (routes.json "flagged") are listed only while a switch is on. */
test('lists a flagged page only while one of its switches is on', async () => {
  const { pageEnabled } = await import('./lib/sitemap-entries.mjs');
  const routes = { flagged: { 'referenz-hausvio': ['positioningV2', 'caseHausvio'], szene: ['scene'] } };
  assert.equal(pageEnabled(routes, 'home', {}), true, 'a page without a switch always exists');
  assert.equal(pageEnabled(routes, 'referenz-hausvio', { positioningV2: false, caseHausvio: false }), false);
  assert.equal(pageEnabled(routes, 'referenz-hausvio', { positioningV2: false, caseHausvio: true }), true);
  assert.equal(pageEnabled(routes, 'szene', {}), false, 'an unknown switch counts as off');
});

test('leaves the pages of the release switches out of both sitemaps while the switches are off, and lists them when on', () => {
  const flaggedKeys = Object.keys(routes.flagged);
  assert.ok(flaggedKeys.length >= 4);
  for (const siteId of ['de', 'tr']) {
    const off = sitemapEntries({ routes, registry, sites, siteId, today: '2026-12-19', features: {} });
    const slugsOff = off.map((e) => new URL(e.loc).pathname);
    for (const key of flaggedKeys) {
      for (const slug of Object.values(routes.pages[key])) assert.ok(!slugsOff.some((p) => p.includes(slug)), `${siteId}: ${slug}`);
    }
  }
  const on = sitemapEntries({
    routes, registry, sites, siteId: 'de', today: '2026-12-19',
    features: { positioningV2: true, caseHausvio: true, scene: true },
  }).map((e) => new URL(e.loc).pathname);
  assert.ok(on.includes('/auftrag-ohne-zettel/'));
  assert.ok(on.includes('/referenzen/hausvio/'));
  assert.ok(!on.includes('/szene/'), 'the recording route is closed to search engines even with its switch on');
});

/* With positioningV2 on, /buero-assistent/ is redirected: only that German address leaves the sitemap. */
test('keeps the English and Turkish office assistant while only the German address is redirected, hreflang de points to the replacement', () => {
  const features = { positioningV2: true };
  const de = sitemapEntries({ routes, registry, sites, siteId: 'de', today: '2026-12-19', features });
  const paths = de.map((e) => new URL(e.loc).pathname);
  assert.ok(!paths.includes('/buero-assistent/'));
  assert.ok(paths.includes('/en/office-assistant/'));
  const en = de.find((e) => new URL(e.loc).pathname === '/en/office-assistant/');
  assert.equal(hrefs(en).de, 'https://softlyx.de/angebot-aus-sprachnotiz/');
  assert.equal(hrefs(en)['x-default'], 'https://softlyx.de/angebot-aus-sprachnotiz/');
  const tr = sitemapEntries({ routes, registry, sites, siteId: 'tr', today: '2026-12-19', features });
  const trEntry = tr.find((e) => new URL(e.loc).pathname === '/ofis-asistani/');
  assert.equal(hrefs(trEntry).de, 'https://softlyx.de/angebot-aus-sprachnotiz/');
  const off = sitemapEntries({ routes, registry, sites, siteId: 'de', today: '2026-12-19', features: {} });
  assert.ok(off.some((e) => new URL(e.loc).pathname === '/buero-assistent/'));
});
