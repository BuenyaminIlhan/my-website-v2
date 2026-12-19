/**
 * Rules of the legal check (scripts/legal-check.mjs loads every page of the built site in a browser and
 * hands what it saw to these functions). Pure functions, pinned by scripts/legal-rules.test.mjs.
 *
 * Every function returns a list of problems, each one a sentence that names the page and the cause.
 * An empty list means the rule holds.
 *
 *  1. Footer: visible links to the legal notice and the privacy policy of the language of the page.
 *  2. Requests: every request and every resource tag goes to the own origin (no fonts, CDN, tracker).
 *  3. Storage: no cookie, nothing in localStorage or sessionStorage after loading without a click.
 *  4. Accessibility: axe-core violations of impact serious or critical are errors, the rest only a warning.
 *  5. Words: claims that cannot be proven (see FORBIDDEN_WORDS) do not appear in the visible text.
 *
 * Not legal advice: the check keeps known mistakes from going live, it does not certify a page.
 */

/** axe-core tags: WCAG 2.0 A and AA, 2.1 AA, 2.2 AA. */
export const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Claims that were wrong on a live site once or cannot be proven; any language of the pages. */
export const FORBIDDEN_WORDS = [
  /DSGVO-konform/i,
  /rechtssicher/i,
  /Server\s+in\s+Deutschland/i,
  /servers?\s+in\s+Germany/i,
  /GDPR[- ]compliant/i,
];

const SERIOUS = new Set(['serious', 'critical']);

/** Paths (with slashes at both ends) of the two legal pages for a page path, from routes.json. */
export function expectedLegalPaths(routes, pathname, siteId) {
  const lang = siteId === 'tr' ? 'tr' : pathname === '/en' || pathname.startsWith('/en/') ? 'en' : 'de';
  const prefix = lang === 'en' ? '/en' : '';
  const slug = (key) => `${prefix}/${routes.pages[key][lang]}/`;
  return { lang, legal: slug('legal'), privacy: slug('privacy') };
}

/**
 * A page closed to search engines (routes.json "noindex") may be bare: the scene is a camera stand for the
 * recording, with no header or footer. Only the footer rule is waived for it; every other rule still applies.
 */
export function isBarePage(routes, pathname) {
  const slugs = (routes.noindex ?? []).flatMap((key) => Object.values(routes.pages[key] ?? {})).filter(Boolean);
  return slugs.some((slug) => pathname === `/${slug}/` || pathname === `/en/${slug}/`);
}

/** 1. The footer links to both legal pages. `hrefs` are the pathnames of the links inside the footer. */
export function checkLegalLinks(where, hrefs, expected) {
  const normal = new Set(hrefs.map((h) => (h.endsWith('/') ? h : `${h}/`)));
  return [expected.legal, expected.privacy]
    .filter((path) => !normal.has(path))
    .map((path) => `${where}: the footer has no link to ${path}`);
}

/** The host of a URL, or null for what is not a network request (data:, blob:, about:, same-document). */
function hostOf(url) {
  try {
    const parsed = new URL(url);
    return /^https?:$|^wss?:$/.test(parsed.protocol) ? parsed.host : null;
  } catch {
    return null;
  }
}

/** 2. Every URL a page requested or points a resource tag at belongs to the origin that served it. */
export function checkOrigins(where, urls, ownHost) {
  const foreign = new Set();
  for (const url of urls) {
    const host = hostOf(url);
    if (host !== null && host !== ownHost) foreign.add(host);
  }
  return [...foreign].map((host) => `${where}: a request goes to the foreign host ${host}`);
}

/** 3. No cookie and no entry in the browser storage. */
export function checkStorage(where, { cookies, local, session }) {
  const problems = [];
  if (cookies.length) problems.push(`${where}: sets cookies (${cookies.join(', ')})`);
  if (local.length) problems.push(`${where}: writes to localStorage (${local.join(', ')})`);
  if (session.length) problems.push(`${where}: writes to sessionStorage (${session.join(', ')})`);
  return problems;
}

/** 4. axe-core: `violations` as {id, impact, help, nodes}. Serious and critical fail, the rest is only reported. */
export function checkAxe(where, violations) {
  const errors = [];
  const warnings = [];
  for (const v of violations) {
    const line = `${where}: axe ${v.id} (${v.impact}), ${v.help}, ${v.nodes} element(s)${v.first ? `, first ${v.first}` : ''}`;
    (SERIOUS.has(v.impact) ? errors : warnings).push(line);
  }
  return { errors, warnings };
}

/** 5. Forbidden claims in the visible text. */
export function checkWords(where, text) {
  return FORBIDDEN_WORDS.filter((re) => re.test(text)).map((re) => `${where}: contains the forbidden claim ${re}`);
}
