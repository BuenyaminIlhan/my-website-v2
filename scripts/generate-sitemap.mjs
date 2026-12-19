// Generates the sitemap.xml of one site with hreflang alternates across both sites, from the
// same route map and site list the app uses. Runs after the build of that site:
//   node scripts/generate-sitemap.mjs        softlyx.de, after `ng build` (npm run build)
//   node scripts/generate-sitemap.mjs tr     softlyx.tr, after the site-tr build (npm run build:tr)

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { announcesSitemap } from './robots-check.mjs';
import { readFeatures, readSites, siteById } from './site-config-reader.mjs';
import { sitemapEntries, sitemapXml } from './lib/sitemap-entries.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE_ID = process.argv[2] ?? 'de';

const routes = JSON.parse(readFileSync(join(root, 'src/app/i18n/routes.json'), 'utf8'));
const registry = JSON.parse(readFileSync(join(root, 'src/app/blog/blog-registry.json'), 'utf8'));

/* Read from the app's own site list instead of repeating it. A second copy would make
   the checks below compare this file against itself: every URL would be wrong, every
   URL would still be shaped, and nothing would notice. */
const sites = readSites();
const site = siteById(sites, SITE_ID);
const BASE = site.baseUrl;
const OUT_DIR = join(root, site.outDir);

/* robots.txt must name this sitemap; the rule and its reason live in robots-check.mjs. */
if (!announcesSitemap(readFileSync(join(root, site.robotsFile), 'utf8'), BASE)) {
  console.error(`${site.robotsFile} does not announce ${BASE}/sitemap.xml.`);
  process.exit(1);
}

/* Every absolute URL this file emits must have the shape absoluteUrl() produces in
   src/app/i18n/route-map.ts: the base URL, then non-empty segments, always closed by
   exactly one slash. The rule is written down twice — this script is plain Node and
   cannot import the TypeScript helper — so each side pins it for itself: the app side
   in seo.service.spec.ts, this side in the check below, which runs on every deploy
   (scripts/deploy/de.sh and the CI workflow call "npm run build"). A sitemap that contradicts the
   pages' own canonical links must not reach the server. The entries themselves are
   pinned in scripts/sitemap-entries.test.mjs.

   Only the path is matched: the host is already guaranteed by the startsWith(BASE)
   filter below, so spelling out scheme and host here would add nothing but a way for
   a port or a staging base to fail as a "malformed URL" that blames the slug.
   Segments are restricted to what the slug tables use, plus percent-encoding for
   non-ASCII slugs — which is why uppercase is allowed: percent-encoded octets are
   written in uppercase hex, and a region-suffixed locale segment like "en-GB" would
   otherwise fail the build for nothing. That also rules out the characters which would
   have to be XML-escaped in the output: "&" in a slug would otherwise produce a perfectly shaped URL
   inside an invalid sitemap. A slug outside this set fails the build on purpose;
   widen the set here and add escaping to the output in the same change. */
const PATH_SHAPE = /^\/(?:[a-zA-Z0-9._~%-]+\/)*$/;

const entries = sitemapEntries({ routes, registry, sites, siteId: SITE_ID, today: new Date().toISOString().slice(0, 10), features: readFeatures() });
const xml = sitemapXml(entries);
const NOINDEX = new Set(routes.noindex ?? []);

if (!existsSync(OUT_DIR)) {
  console.error(`Output directory not found: ${OUT_DIR} — run "ng build" first.`);
  process.exit(1);
}

const own = entries.flatMap(e => [e.loc, ...e.alternates.map(a => a.href)]).filter(u => u.startsWith(BASE));

/* Belt and braces: whatever sitemapEntries did, a noindex page must not be in the output. */
const leaked = [...NOINDEX].flatMap((key) => {
  const slugs = Object.values(routes.pages[key] ?? {}).filter(Boolean);
  return own.filter((u) => slugs.some((s) => new URL(u).pathname.split('/').includes(s)));
});
if (leaked.length) {
  console.error('Sitemap lists pages that are closed to search engines (routes.json "noindex"):');
  for (const u of new Set(leaked)) console.error(`  ${u}`);
  process.exit(1);
}

const malformed = own.filter(u => !PATH_SHAPE.test(new URL(u).pathname));
if (malformed.length) {
  console.error('Sitemap URLs do not match the form the server serves (see PATH_SHAPE):');
  for (const u of malformed) console.error(`  ${u}`);
  process.exit(1);
}

/* A shaped URL can still point nowhere: rename a slug in routes.json and the sitemap
   advertises a directory that was never prerendered. The build output is right here,
   so ask it. */
const unbuilt = [...new Set(own)].filter(
  u => !existsSync(join(OUT_DIR, new URL(u).pathname.slice(1), 'index.html')),
);
if (unbuilt.length) {
  console.error('Sitemap lists URLs that were not prerendered — check routes.json against the build:');
  for (const u of unbuilt) console.error(`  ${u}`);
  process.exit(1);
}

writeFileSync(join(OUT_DIR, 'sitemap.xml'), xml);
console.log(`sitemap.xml for ${BASE} written with ${entries.length} URLs.`);
