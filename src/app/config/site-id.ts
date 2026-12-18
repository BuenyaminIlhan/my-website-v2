import type { SiteId } from './sites';

/**
 * The site this build produces. `ng build` builds softlyx.de; the configuration site-tr in
 * angular.json replaces this file with site-id.tr.ts (fileReplacements) and builds softlyx.tr.
 */
export const SITE_ID: SiteId = 'de';
