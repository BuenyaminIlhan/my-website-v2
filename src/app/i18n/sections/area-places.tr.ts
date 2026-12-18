/**
 * The place of each Turkish city page on softlyx.tr, keyed by its slug. Its own small file, as
 * in area-places.de.ts: the footer links every city page and must not pull their texts into the
 * first load. The slugs of Manisa and İzmir stay as on the old site, because search engines
 * already know them.
 */
export const AREA_PLACES_TR = {
  'manisa-web-tasarim': 'Manisa',
  'izmir-web-tasarim': 'İzmir',
  'denizli-yazilim-firmasi': 'Denizli',
  'usak-yazilim-firmasi': 'Uşak',
  'afyon-yazilim-firmasi': 'Afyonkarahisar',
  'bursa-yazilim-firmasi': 'Bursa',
  'balikesir-yazilim-firmasi': 'Balıkesir',
} as const;

export type AreaPlaceKeyTr = keyof typeof AREA_PLACES_TR;
