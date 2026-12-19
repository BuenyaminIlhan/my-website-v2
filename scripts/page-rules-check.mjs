// Checks the prerendered pages of a site against scripts/lib/page-rules.mjs.
//   node scripts/page-rules-check.mjs        softlyx.de, after `ng build`
//   node scripts/page-rules-check.mjs tr     softlyx.tr, after the site-tr build
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readSites, siteById } from './site-config-reader.mjs';
import { euroIn, foreignResources, germanProviderIn, namesTurgutlu } from './lib/page-rules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const siteId = process.argv[2] ?? 'de';
const site = siteById(readSites(), siteId);
const out = join(root, site.outDir);
if (!existsSync(out)) {
  console.error(`page rules: ${out} not found, run the build first.`);
  process.exit(1);
}

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : path.endsWith('.html') ? [path] : [];
  });

const problems = [];
const pages = walk(out);
for (const file of pages) {
  const html = readFileSync(file, 'utf8');
  const where = file.slice(out.length);
  if (siteId === 'tr') {
    const euro = euroIn(html);
    if (euro) problems.push(`${where}: shows "${euro}" although softlyx.tr shows no prices`);
  }
  if (siteId === 'tr') {
    // index.csr.html is the German app shell, answered 404 on the server (deploy-config.test.mjs).
    const german = where === '/index.csr.html' ? null : germanProviderIn(html);
    if (german) problems.push(`${where}: names "${german}", but softlyx.tr is its own company in Turgutlu`);
    if (where.startsWith('/kunye/') && !namesTurgutlu(html)) problems.push(`${where}: the Künye does not name Turgutlu`);
  }
  for (const resource of foreignResources(html)) problems.push(`${where}: loads from a foreign domain (${resource})`);
}
if (pages.length < 5) problems.push(`only ${pages.length} pages found in ${out}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`ok   ${pages.length} pages: no resource from a foreign domain${siteId === 'tr' ? ', no Euro price, no German provider data' : ''}`);
