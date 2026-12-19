// Adds the 301 redirects of the switches that are on to the built .htaccess of softlyx.de.
// Runs after `ng build` (npm run build), next to the sitemap. Does nothing while every switch is off.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { readFeatures, readSites, siteById } from './site-config-reader.mjs';
import { redirectRules, withRedirects } from './lib/feature-redirects.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const site = siteById(readSites(), 'de');
const routes = JSON.parse(readFileSync(join(root, 'src/app/i18n/routes.json'), 'utf8'));
const rules = redirectRules({ routes, features: readFeatures(), baseUrl: site.baseUrl });
const file = join(root, site.outDir, '.htaccess');

if (rules.length === 0) {
  console.log('feature redirects: none (all switches off).');
} else if (!existsSync(file)) {
  console.error(`feature redirects: ${file} not found, run "ng build" first.`);
  process.exit(1);
} else {
  writeFileSync(file, withRedirects(readFileSync(file, 'utf8'), rules));
  console.log(`feature redirects: ${rules.length} rule(s) added to ${file}.`);
}
