/**
 * Pure parts of the contrast guard: WCAG arithmetic, a flat-rule reader for
 * compiled CSS, and the check of the enquiry form's error line. No file access
 * here, so the tests can feed it samples.
 */

export const channels = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};

export const luminance = (hex) =>
  channels(hex)
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    })
    .reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * c, 0);

export const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/* Both comment forms. The URL guard keeps `https://…` from being eaten as a
   line comment. */
const BLOCK_COMMENT = new RegExp('[/][*][^]*?[*][/]', 'g');
const LINE_COMMENT = new RegExp('(^|[^:])[/][/].*', 'gm');
export const stripComments = (css) => css.replace(BLOCK_COMMENT, '').replace(LINE_COMMENT, '$1');

/* Every innermost rule as { selectors, declarations }. Grouped selectors are
   split, so `.a, .b { ... }` is found under either name. Only meaningful on
   compiled CSS: nesting is already resolved there. */
const RULE = new RegExp('([^{}]+)[{]([^{}]*)[}]', 'g');
const SPACES = new RegExp('[ ]+', 'g');
export const rulesOf = (css) =>
  [...stripComments(css).matchAll(RULE)].map((m) => ({
    selectors: m[1]
      .split(',')
      .map((s) => s.trim().replace(SPACES, ' '))
      .filter(Boolean),
    declarations: m[2],
  }));

export const declaration = (rules, selector, property) => {
  const hit = rules
    .filter((r) => r.selectors.includes(selector))
    .map((r) => r.declarations.match(new RegExp(property + ':[ ]*([^;]+)')))
    .filter(Boolean)
    .pop();
  return hit ? hit[1].trim() : null;
};

/* Only the LAST compound counts: `.wz-error a` styles the link inside the
   message and is not the message itself. `p.wz-error` and `.card.wz-error`
   count, `.wz-error-x` does not. */
export const targetsClass = (selector, className) => {
  const last = selector.split(new RegExp('[\\s>+~]+')).filter(Boolean).pop() ?? '';
  const escaped = className.replace(new RegExp('[-\\\\^$*+?.()|[\\]{}]', 'g'), '\\$&');
  return new RegExp('[.]' + escaped + '(?![-\\w])').test(last);
};

export const rulesFor = (css, className) =>
  rulesOf(css).filter((rule) => rule.selectors.some((s) => targetsClass(s, className)));

export const colourDeclarations = (rules) =>
  rules
    .flatMap((rule) => [...rule.declarations.matchAll(new RegExp('(^|[\\s;{])color[ ]*:[ ]*([^;}]+)', 'g'))])
    .map((m) => m[2].trim());

const TOKEN = new RegExp('^var[(]--sx-([a-z0-9-]+)[)]$');

const checkColour = (colour, className, tokens, grounds, min) => {
  const name = TOKEN.exec(colour)?.[1];
  const hex = name ? tokens.get(name) : null;
  if (!hex) return { problems: ['.' + className + ' is painted with ' + colour + ', not with a measured --sx-* token'], lines: [] };
  const problems = [];
  const lines = [];
  for (const ground of grounds) {
    const g = tokens.get(ground);
    if (!g) continue;
    const ratio = contrast(hex, g);
    const ok = ratio >= min;
    lines.push((ok ? 'ok  ' : 'FAIL') + ' .' + className + ' --sx-' + name + ' ' + hex + ' on --sx-' + ground + ' (' + g + '): ' + ratio.toFixed(2) + ':1');
    if (!ok) problems.push('.' + className + ' --sx-' + name + ' on --sx-' + ground + ': ' + ratio.toFixed(2) + ':1, needs ' + min + ':1');
  }
  return { problems, lines };
};

/**
 * Checks the text colour of one class in compiled CSS. A class that no rule
 * paints, or that declares no colour, is a failure: a guard that finds nothing
 * to measure must not pass. A colour must be a measured --sx-* token and reach
 * `min` on every ground.
 * @param {string} css compiled CSS (nesting resolved)
 * @param {string} className without the dot
 * @param {Map<string, string|null>} tokens token name (no prefix) to hex
 * @param {string[]} grounds token names the text may sit on
 * @returns {{problems: string[], lines: string[]}}
 */
export const checkErrorClass = (css, className, tokens, grounds, min = 4.5) => {
  const rules = rulesFor(css, className);
  if (rules.length === 0) {
    return { problems: ['no stylesheet has a rule for .' + className + ': nothing to measure'], lines: [] };
  }
  const colours = colourDeclarations(rules);
  if (colours.length === 0) {
    return { problems: ['no rule for .' + className + ' declares a colour: nothing to measure'], lines: [] };
  }
  const parts = colours.map((c) => checkColour(c, className, tokens, grounds, min));
  return { problems: parts.flatMap((p) => p.problems), lines: parts.flatMap((p) => p.lines) };
};
