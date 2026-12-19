/**
 * The 301 redirects that belong to a release switch (routes.json "redirected"): while the
 * switch is on, an old page of softlyx.de leads to the page that replaces it. They cannot
 * sit in public/.htaccess, which is static, so scripts/feature-redirects.mjs adds them to
 * the built .htaccess after the build. Pure functions, pinned in feature-redirects.test.mjs.
 */

/** The German slug of a page key, or undefined. */
const germanSlug = (routes, key) => routes.pages[key]?.de;

/**
 * The redirect rules for the switches that are on, one line each, in Apache syntax.
 * Only softlyx.de has an .htaccess; the Turkish site keeps its pages.
 */
export function redirectRules({ routes, features, baseUrl }) {
  const rules = [];
  for (const [flag, moves] of Object.entries(routes.redirected ?? {})) {
    if (features[flag] !== true) continue;
    for (const [from, to] of Object.entries(moves)) {
      const fromSlug = germanSlug(routes, from);
      const toSlug = germanSlug(routes, to);
      if (fromSlug === undefined || toSlug === undefined) throw new Error(`routes.json "redirected": unknown page ${from} or ${to}`);
      rules.push(`RewriteRule ^${fromSlug}/?$ ${baseUrl}/${toSlug}/ [R=301,L]`);
    }
  }
  return rules;
}

const MARK = '# feature-redirects';

/** The .htaccess text with the redirect block right after `RewriteEngine On`; unchanged when there are no rules. */
export function withRedirects(htaccess, rules) {
  if (htaccess.includes(MARK)) throw new Error('the .htaccess already holds a feature-redirects block');
  if (rules.length === 0) return htaccess;
  const block = [`${MARK}: pages replaced while a release switch is on (routes.json "redirected").`, ...rules, ''].join('\n');
  const anchor = /^RewriteEngine On\r?\n/m;
  if (!anchor.test(htaccess)) throw new Error('the .htaccess has no "RewriteEngine On" line to put the block after');
  return htaccess.replace(anchor, (line) => `${line}\n${block}`);
}

/** The keys of the pages of softlyx.de that a switch has redirected away. */
export function redirectedAway({ routes, features }) {
  return Object.entries(routes.redirected ?? {}).flatMap(([flag, moves]) => (features[flag] === true ? Object.keys(moves) : []));
}

/** Page key -> key of the page that replaces it, for the switches that are on. */
export function redirectTargets({ routes, features }) {
  const targets = {};
  for (const [flag, moves] of Object.entries(routes.redirected ?? {})) {
    if (features[flag] === true) Object.assign(targets, moves);
  }
  return targets;
}
