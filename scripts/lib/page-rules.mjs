/**
 * Rules over the prerendered pages of a site (scripts/page-rules-check.mjs runs them after the
 * build; page-rules.test.mjs pins them on fixtures). Pure functions.
 *
 * - No Euro price on softlyx.tr: Turkish prices are not decided (concept of 2026-12-19).
 * - No resource from a foreign domain: no script, iframe, image, link, media or object that
 *   loads from outside softlyx.de and softlyx.tr. A plain <a href> is not a resource and is fine
 *   (the link to the Google profile). The reviews carry no third-party script (concept, section 6).
 */

const EURO = /€|\bEUR\b|\bEuros?\b/i;
const RESOURCE = /<(script|iframe|img|link|source|video|audio|embed|object)\b[^>]*?\b(?:src|href|data)\s*=\s*"(https?:\/\/[^"]+)"/gi;
const OWN_HOST = /^(?:www\.)?softlyx\.(?:de|tr)$/;

/** The first Euro sign or word in a page, or null. */
export function euroIn(html) {
  return EURO.exec(html)?.[0] ?? null;
}

/** Every resource tag of a page that loads from a foreign host, as "tag host". */
export function foreignResources(html) {
  const found = [];
  for (const m of html.matchAll(RESOURCE)) {
    const host = new URL(m[2]).host;
    if (!OWN_HOST.test(host)) found.push(`${m[1].toLowerCase()} ${host}`);
  }
  return found;
}
