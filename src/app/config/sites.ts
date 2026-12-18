import sitesJson from './sites.json';
import type { Lang } from '../i18n/translations';

/** The two websites built from this repository. */
export type SiteId = 'de' | 'tr';

export interface Site {
  /** The site's one address, without a closing slash. */
  baseUrl: string;
  /** The languages this site serves, its default first. */
  locales: readonly Lang[];
  /** The language served at the root, without a prefix. */
  defaultLocale: Lang;
  /** Where the build of this site lands, relative to the repository (read by the Node scripts). */
  outDir: string;
  /** The robots.txt this site ships, relative to the repository; it names the site's sitemap. */
  robotsFile: string;
}

/**
 * softlyx.de serves German at the root and English under /en/; softlyx.tr serves Turkish
 * only (decision of 2026-12-18: English exists once, on softlyx.de). The data lives in
 * sites.json so the Node scripts (sitemap, robots, head check) read the same values.
 */
export const SITES = sitesJson as Readonly<Record<SiteId, Site>>;

/** The site each language lives on: German and English on softlyx.de, Turkish on softlyx.tr. */
export const LOCALE_SITE: Readonly<Record<Lang, SiteId>> = { de: 'de', en: 'de', tr: 'tr' };

/** The site a language lives on, with its data. */
export function siteOf(lang: Lang): Site {
  return SITES[LOCALE_SITE[lang]];
}

/**
 * The link to the other country site, in the footer: its home page and its language.
 * On softlyx.de it leads to softlyx.tr in Turkish, on softlyx.tr to softlyx.de in German.
 */
export function countrySiteOf(site: SiteId): { url: string; lang: Lang } {
  const other = SITES[site === 'de' ? 'tr' : 'de'];
  return { url: `${other.baseUrl}/`, lang: other.defaultLocale };
}
