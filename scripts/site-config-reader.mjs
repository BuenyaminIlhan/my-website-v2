/**
 * Reads the two sites (softlyx.de and softlyx.tr) from src/app/config/sites.json, the file
 * the app reads through src/app/config/sites.ts. The Node scripts cannot import the
 * TypeScript module, and a second copy of an address would let a check compare a file
 * against itself — so they all read the one file through this.
 */
import { readFileSync } from 'node:fs';

/** Every language of both sites, in the order hreflang lists them (ALL_LOCALES in translations.ts). */
export const ALL_LOCALES = ['de', 'en', 'tr'];

/**
 * @returns {Record<string, { baseUrl: string, locales: string[], defaultLocale: string, outDir: string, robotsFile: string }>}
 */
export function readSites() {
  return JSON.parse(readFileSync(new URL('../src/app/config/sites.json', import.meta.url), 'utf8'));
}

/**
 * The site of a site id, or an error that names the known ones: a typo on the command line
 * must not build a sitemap for nothing.
 *
 * @param {ReturnType<typeof readSites>} sites
 * @param {string} id
 */
export function siteById(sites, id) {
  const site = sites[id];
  if (!site) throw new Error(`unknown site "${id}", known: ${Object.keys(sites).join(', ')}`);
  return site;
}

/**
 * The site each language lives on, with its data (LOCALE_SITE in sites.ts).
 *
 * @param {ReturnType<typeof readSites>} sites
 * @param {string} lang
 */
export function siteOfLang(sites, lang) {
  const site = Object.values(sites).find((s) => s.locales.includes(lang));
  if (!site) throw new Error(`no site serves the language "${lang}"`);
  return site;
}

/**
 * SITE_CONFIG.baseUrl of the German site, the address every plain file of softlyx.de repeats.
 */
export function readBaseUrl(id = 'de') {
  return siteById(readSites(), id).baseUrl;
}

/**
 * The release switches of the site (src/app/config/features.json), the file SITE_CONFIG.features
 * reads. The sitemap lists a page behind a switch only while the switch is on.
 */
export function readFeatures() {
  return JSON.parse(readFileSync(new URL('../src/app/config/features.json', import.meta.url), 'utf8'));
}
