import type { AreaPageKey } from '../route-map';

/**
 * The place of each page for a place Softlyx works in. Its own small file: the footer
 * links all four pages from every page, and must not pull their texts into the first load.
 */
export const AREA_PLACES_DE: Readonly<Record<AreaPageKey, string>> = {
  'software-handwerk-siegburg': 'Siegburg',
  'software-handwerk-bonn': 'Bonn',
  'software-handwerk-koeln': 'Köln',
  'software-handwerk-sankt-augustin': 'Sankt Augustin',
};
