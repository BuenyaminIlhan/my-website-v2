/**
 * Contrast guard: reads the shipped stylesheets and does the WCAG arithmetic on
 * the colours that carry text.
 *
 * The site is dark only: one palette, the old names (--bg, --text, ...) that the
 * service pages, the guide, the legal pages and the 404 page still paint with, and
 * the --sx-* tokens of the relaunch. jsdom models no cascade, so a unit test cannot
 * see a colour that fell under its threshold, and the Angular test builder refuses
 * to import a .scss file as text. Hence a script, in the same spirit as
 * layout-check.mjs.
 *
 *   npm run test:contrast
 *
 * Exits non-zero when a checked pair falls under its threshold or when the file
 * moved far enough that the guard can no longer find what it is meant to measure.
 * Silence is not a pass here: a rule it cannot locate is reported, never skipped.
 *
 * What it cannot see: colours set outside the stylesheets. An inline
 * `style="color: ..."` in a template, or a `<style>` block in index.html, ships a
 * colour this guard never reads. No template uses either today; if one ever
 * does, the value belongs in a token here rather than in the markup.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => readFileSync(join(root, rel), 'utf8');
const styles = read('src/styles.scss');

const fail = [];

const channels = (hex) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
};

const luminance = (hex) =>
  channels(hex)
    .map((v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    })
    .reduce((sum, c, i) => sum + [0.2126, 0.7152, 0.0722][i] * c, 0);

const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/* Both comment forms. Sass' `//` survived an earlier version, which meant a
   commented-out `// --danger: #ff4444;` was counted as a real declaration and
   failed a clean tree — and, worse, could have been the value read as shipped.
   The URL guard keeps `https://…` from being eaten as a line comment. */
const BLOCK_COMMENT = new RegExp('[/][*][^]*?[*][/]', 'g');
const LINE_COMMENT = new RegExp('(^|[^:])[/][/].*', 'gm');
const stripComments = (css) => css.replace(BLOCK_COMMENT, '').replace(LINE_COMMENT, '$1');

/* Every innermost rule as { selectors, declarations }. Grouped selectors are
   split, so `.visitor-line, .load-line { ... }` is found under either name — a
   plain "selector followed by a brace" search only ever sees the last one. */
const RULE = new RegExp('([^{}]+)[{]([^{}]*)[}]', 'g');
const SPACES = new RegExp('[ ]+', 'g');
const rulesOf = (css) =>
  [...stripComments(css).matchAll(RULE)].map((m) => ({
    selectors: m[1]
      .split(',')
      .map((s) => s.trim().replace(SPACES, ' '))
      .filter(Boolean),
    declarations: m[2],
  }));

const declaration = (rules, selector, property) => {
  const hit = rules
    .filter((r) => r.selectors.includes(selector))
    .map((r) => r.declarations.match(new RegExp(property + ':[ ]*([^;]+)')))
    .filter(Boolean)
    .pop();
  return hit ? hit[1].trim() : null;
};

/* ── The error text ────────────────────────────────────────────────
   Both form components once hard-coded #ff4444. It is a token now, and this
   check is what keeps it one: it fails if the token disappears or if any
   stylesheet writes a literal colour for .error-msg again. The shared global
   .error-msg rule in styles.scss is gone (no template used it any more; the
   enquiry form draws its own .wz-error), so the scanner proves itself on a
   probe below instead of on that rule. */
/* rulesOf() returns only INNERMOST blocks. The wizard's .error-msg has a nested
   `a { }`, so its own declarations never appeared there and a literal colour
   slipped straight past an earlier version of this check — reproduced, exit 0,
   before this was written. Hence a scanner that walks braces and reads what a
   rule declares ITSELF, nested children or not. */
/* Compiled, not read. Three hand-written scanners in a row got this wrong:
   the first missed a rule with a nested child, the second missed `p.error-msg`
   because it only accepted the class as the first part of a compound selector,
   and neither could ever see `.error { &-msg { … } }` — the selector does not
   exist in the source text at all. Sass resolves nesting, concatenation and
   grouping for us, and the output has flat selectors and no nested blocks, so
   the innermost-rule parser above is exact on it. */
const compile = (rel) => {
  const css = sass.compile(join(root, rel), { style: 'expanded', loadPaths: [join(root, 'src')] });
  return css.css;
};

/* Only the LAST compound counts: `.error-msg a` styles the mailto link inside
   the message, and that one is var(--accent) on purpose. A rule that merely
   mentions the class is not a rule that paints it. */
const targetsErrorMsg = (selector) => {
  const last = selector.split(new RegExp('[\\s>+~]+')).filter(Boolean).pop() ?? '';
  /* The dot is its own delimiter, so nothing guards the front: `p.error-msg`
     and `.card.error-msg` both count, while `.form-error-msg` never contains
     the substring at all. Two earlier versions demanded a non-word character
     before the dot and therefore missed every compound selector. */
  return new RegExp('[.]error-msg(?![-\\w])').test(last);
};

const errorColoursIn = (css) =>
  rulesOf(css)
    .filter((rule) => rule.selectors.some(targetsErrorMsg))
    .flatMap((rule) => [...rule.declarations.matchAll(new RegExp('(^|[\\s;{])color[ ]*:[ ]*([^;}]+)', 'g'))])
    .map((m) => m[2].trim());

const errorRuleColours = (rel) => errorColoursIn(compile(rel));

/* The tripwire: this scanner must find a colour where one is written. If it
   cannot, every stylesheet check below would pass by finding nothing, which is
   exactly how a guard reports success while measuring air. The probe has the
   shapes earlier versions missed: a compound selector, nesting, a nested child. */
const PROBE = '.card { p.error-msg { color: red; a { color: blue; } } }';
const probeColours = errorColoursIn(sass.compileString(PROBE, { style: 'expanded' }).css);
if (probeColours.join() !== 'red') {
  fail.push('the .error-msg scanner read ' + JSON.stringify(probeColours) + ' from its probe, expected ["red"]: every check below is meaningless');
}

/** A custom property declared in the :root block of styles.scss. */
const rootVar = (name) => {
  const block = stripComments(styles).match(new RegExp(':root[ ]*[{]([^}]*)[}]'));
  if (!block) {
    fail.push('src/styles.scss has no :root block any more');
    return null;
  }
  const found = block[1].match(new RegExp('--' + name + ':[ ]*(#[0-9a-fA-F]{3,6})'));
  if (!found) {
    fail.push(':root has no --' + name);
    return null;
  }
  return found[1];
};

/* Both grounds: the two forms sit on different ones, and --surface is the
   tighter of the two. */
const danger = rootVar('danger');
const onSurface = rootVar('surface');
const onBg = rootVar('bg');
if (danger && onSurface && onBg) {
  for (const [ground, hex] of [['--surface', onSurface], ['--bg', onBg]]) {
    const ratio = contrast(danger, hex);
    const ok = ratio >= 4.5;
    console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' the error text - ' + danger
      + ' on ' + ground + ' (' + hex + '): ' + ratio.toFixed(2) + ':1');
    if (!ok) fail.push('the error text on ' + ground + ': ' + ratio.toFixed(2) + ':1, needs 4.5:1');
  }
}

/* Anything that writes the colour itself would sail past the checks above,
   because those read the shared rule. Every stylesheet in the tree is scanned,
   not a hand-kept list of two: a third form would otherwise arrive unmeasured,
   and so would a rule moved into a file nobody thought to add here.
   Anything that is not var(--danger) is rejected, not just hex — `red` and
   `rgb(255, 68, 68)` are the same regression spelled differently. */
const scssFiles = (dir) =>
  readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const rel = dir + '/' + entry.name;
    if (entry.isDirectory()) return scssFiles(rel);
    /* .css too: src/tailwind.css is a real stylesheet and is listed in
       angular.json before styles.scss, so a rule or a --danger override in it
       ships. Sass compiles plain CSS without complaint — but it does NOT
       resolve `@import "tailwindcss"`, so what is scanned is what literally
       stands in the file, not Tailwind's generated output. */
    return /[.](?:scss|css)$/.test(entry.name) ? [rel] : [];
  });

const sheets = scssFiles('src');
if (sheets.length < 2) {
  fail.push('the stylesheet scan found ' + sheets.length + ' file(s) under src/ — it is looking in the wrong place');
}
for (const rel of sheets) {
  for (const colour of errorRuleColours(rel)) {
    if (colour !== 'var(--danger)') {
      fail.push(rel + ' paints .error-msg with ' + colour + ' — use var(--danger)');
    }
  }
}

/* One declaration, or the measurement above is meaningless: a second
   `--danger: ...` later in the file, or a `:host { --danger: ... }` in a
   component, silently wins at runtime while this guard reads the first. */
const dangerDeclarations = [];
for (const rel of sheets) {
  const text = stripComments(read(rel));
  for (const m of text.matchAll(new RegExp('--danger[ ]*:[ ]*([^;}]+)', 'g'))) {
    dangerDeclarations.push({ rel, value: m[1].trim() });
  }
}
if (dangerDeclarations.length !== 1) {
  fail.push('--danger is declared ' + dangerDeclarations.length + ' time(s) ('
    + dangerDeclarations.map((d) => d.rel + ': ' + d.value).join('; ')
    + ') - expected exactly one, in styles.scss');
} else if (dangerDeclarations[0].rel !== 'src/styles.scss') {
  fail.push('--danger is declared outside styles.scss: ' + dangerDeclarations[0].rel);
}

/* ── The old text tokens still in use ──────────────────────────────
   The service pages, the guide, the legal pages and the 404 page still paint
   with --text, --muted, --dim and --accent on --bg and --surface. They keep
   their values until those pages are restyled, so they are measured here the
   same way the new tokens are. */
const OLD_TEXTS = ['text', 'muted', 'dim', 'accent', 'brand'];
const OLD_GROUNDS = ['bg', 'surface'];
for (const name of OLD_TEXTS) {
  for (const ground of OLD_GROUNDS) {
    const a = rootVar(name);
    const b = rootVar(ground);
    if (!a || !b) continue;
    const ratio = contrast(a, b);
    const ok = ratio >= 4.5;
    console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' old name: --' + name + ' ' + a + ' on --' + ground
      + ' (' + b + '): ' + ratio.toFixed(2) + ':1');
    if (!ok) fail.push('old name: --' + name + ' on --' + ground + ': ' + ratio.toFixed(2) + ':1, needs 4.5:1');
  }
}

/* ── The relaunch palette (src/styles/_next-tokens.scss) ────────────
   The new design ships its own --sx-* tokens next to the old ones. They are
   measured here from the partial itself, so a retuned colour is re-measured on
   the next run instead of trusted from a comment. Three tripwires keep the
   numbers honest: the partial must have exactly one :root block, the compiled
   global stylesheet must carry each measured token exactly once with the same
   value (a missing @use, or a second declaration that wins at runtime, both
   fail), and no other stylesheet may redeclare one of them. */
const NEXT_TOKENS = 'src/styles/_next-tokens.scss';
const nextRoots = [...stripComments(read(NEXT_TOKENS)).matchAll(new RegExp(':root[ ]*[{]([^}]*)[}]', 'g'))];
if (nextRoots.length !== 1) {
  fail.push(NEXT_TOKENS + ' has ' + nextRoots.length + ' :root block(s), expected exactly one');
}
const nextBlock = nextRoots.length ? nextRoots[0][1] : '';

/** A --sx-* colour from the relaunch partial. Plain 3- or 6-digit hex only. */
const nextVar = (name) => {
  const found = nextBlock.match(new RegExp('--sx-' + name + '[ ]*:[ ]*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})[ ]*;'));
  if (!found) {
    fail.push(NEXT_TOKENS + ' has no plain hex value for --sx-' + name);
    return null;
  }
  return found[1];
};

const NEXT_TEXTS = ['text', 'soft', 'muted', 'amber'];
const NEXT_GROUNDS = ['bg', 'surface', 'surface-2', 'inset'];
const nextColours = new Map(
  [...NEXT_TEXTS, ...NEXT_GROUNDS, 'ink', 'amber-hi'].map((name) => [name, nextVar(name)]),
);

const globalCss = stripComments(compile('src/styles.scss'));
for (const [name, hex] of nextColours) {
  if (!hex) continue;
  const shipped = [...globalCss.matchAll(new RegExp('--sx-' + name + '[ ]*:[ ]*([^;}]+)', 'g'))].map((m) => m[1].trim());
  if (shipped.length !== 1 || shipped[0].toLowerCase() !== hex.toLowerCase()) {
    fail.push('the compiled styles.scss declares --sx-' + name + ' ' + shipped.length + ' time(s) ('
      + shipped.join(', ') + '), expected once as ' + hex + ' — is ' + NEXT_TOKENS + ' still loaded with @use?');
  }
}
for (const rel of sheets) {
  if (rel === NEXT_TOKENS) continue;
  const text = stripComments(read(rel));
  for (const name of nextColours.keys()) {
    if (new RegExp('--sx-' + name + '[ ]*:').test(text)) {
      fail.push(rel + ' redeclares --sx-' + name + ' — the value measured here would not be the one that ships');
    }
  }
}

/* The filled button is the one pair that is not "text on a surface": ink on
   amber at rest, ink on amber-hi under the hover layer. Which tokens it paints
   with is read from the compiled rules, not assumed. */
const nextRules = rulesOf(globalCss);
const BUTTON_PAINT = [
  ['.sx-btn--solid', 'color', 'var(--sx-ink)'],
  ['.sx-btn--solid', 'background', 'var(--sx-amber)'],
  ['.sx-btn--solid::before', 'background', 'var(--sx-amber-hi)'],
];
for (const [selector, property, expected] of BUTTON_PAINT) {
  const value = declaration(nextRules, selector, property);
  if (value !== expected) {
    fail.push(selector + ' ' + property + ' is ' + value + ', the filled-button pair below assumes ' + expected);
  }
}

const NEXT_PAIRS = [
  ...NEXT_TEXTS.flatMap((text) => NEXT_GROUNDS.map((ground) => [text, ground, '--sx-' + text + ' text'])),
  ['ink', 'amber', 'the filled button'],
  ['ink', 'amber-hi', 'the filled button, hovered'],
];
for (const [fg, bg, label] of NEXT_PAIRS) {
  const a = nextColours.get(fg);
  const b = nextColours.get(bg);
  if (!a || !b) continue;
  const ratio = contrast(a, b);
  const ok = ratio >= 4.5;
  console.log('  ' + (ok ? 'ok  ' : 'FAIL') + ' relaunch: ' + label + ' — --sx-' + fg + ' ' + a
    + ' on --sx-' + bg + ' (' + b + '): ' + ratio.toFixed(2) + ':1');
  if (!ok) fail.push('relaunch: --sx-' + fg + ' on --sx-' + bg + ': ' + ratio.toFixed(2) + ':1, needs 4.5:1');
}

if (fail.length) {
  console.error('\n' + fail.length + ' contrast problem(s):');
  for (const f of fail) console.error('  - ' + f);
  process.exit(1);
}
console.log('\nAll checked colours reach 4.5:1: the error text, the old text names and the relaunch palette.');
