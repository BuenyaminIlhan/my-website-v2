import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/* The older pages (guides, not-found) still carry the old global button
   names. They take the look of the relaunch's building blocks by sharing
   their rules, so the values exist once and the old names follow every change
   to the new ones. */
interface Rule { selectors: string[]; body: string }

/** Innermost blocks of compressed CSS: selector list and declarations. */
const rulesOf = (css: string): Rule[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({
    selectors: m[1].split(',').map(s => s.trim()),
    body: m[2],
  }));

const global = rulesOf(compiledCss('src/styles.scss'));

/** The rule whose selector list contains `selector`; exactly one is expected. */
const ruleWith = (rules: Rule[], selector: string): Rule => {
  const hits = rules.filter(r => r.selectors.includes(selector));
  expect(hits.map(r => r.selectors.join(',')), `rules for ${selector}`).toHaveLength(1);
  return hits[0];
};

const declarations = (rule: Rule): string[] => rule.body.split(';').filter(Boolean).sort();

describe('old button names in the new look', () => {
  /* Every rule of a building block, each with the old names that must share it. */
  const shared: [string, string[]][] = [
    ['.sx-btn', ['.btn-primary', '.btn-ghost']],
    ['.sx-btn::before', ['.btn-primary::before', '.btn-ghost::before']],
    ['.sx-btn:hover::before', ['.btn-primary:hover::before', '.btn-ghost:hover::before']],
    ['.sx-btn:active', ['.btn-primary:active', '.btn-ghost:active']],
    ['.sx-btn:focus-visible', ['.btn-primary:focus-visible', '.btn-ghost:focus-visible']],
    ['.sx-btn--solid', ['.btn-primary']],
    ['.sx-btn--solid::before', ['.btn-primary::before']],
    ['.sx-btn--solid:hover', ['.btn-primary:hover']],
    ['.sx-btn--line', ['.btn-ghost']],
    ['.sx-btn--line::before', ['.btn-ghost::before']],
    ['.sx-btn--line:hover', ['.btn-ghost:hover']],
    ['.sx-btn--sm', ['.btn-compact']],
  ];

  it.each(shared)('%s is also the rule of the old names', (block, old) => {
    const rule = ruleWith(global, block);
    for (const name of old) expect(rule.selectors).toContain(name);
  });

  it('the old names write no look of their own any more: no capitals, no Syne, no lift', () => {
    const old = /\.btn-(primary|ghost|compact)(?![\w-])/;
    const own = global.filter(r => r.selectors.some(s => old.test(s)) && !r.selectors.some(s => s.includes('.sx-')));
    for (const rule of own) {
      expect(rule.body, rule.selectors.join(',')).not.toMatch(/text-transform|Syne|translateY|letter-spacing/);
    }
  });

  /* The older pages have longer labels than the new ones ("Kostenloses
     Erstgespräch anfragen"): unbroken, that pill stuck 80px out of its box and
     made a 320px screen scroll sideways. A second line is the way out. */
  it('a long label may wrap onto a second line, centred, with air around it', () => {
    const wrap = global.filter(r => ['.btn-primary', '.btn-ghost']
      .every(name => r.selectors.includes(name)) && !r.selectors.some(s => s.includes('.sx-')));
    expect(wrap).toHaveLength(1);
    expect(declarations(wrap[0])).toEqual(['line-height:1.2', 'padding-block:8px', 'text-align:center', 'white-space:normal']);
  });
});

/* Names no template uses any more (the enquiry form and the service pages carry the
   sx-* building blocks). Generic as they are, a leftover rule would catch the next
   component that happens to pick one of them. */
describe('retired global names', () => {
  it.each(['.btn-submit', '.btn-next', '.error-msg', '.success-msg', '.success-icon', '.privacy-note', '.service-page'])(
    '%s has no rule in the global stylesheet', name => {
      const word = new RegExp(name.replace('.', '\\.') + '(?![\\w-])');
      expect(global.filter(r => r.selectors.some(s => word.test(s))).map(r => r.selectors.join(','))).toEqual([]);
    },
  );
});
