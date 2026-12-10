import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/* The older pages (service pages, guides, not-found) still carry the old global
   class names. They take the look of the relaunch's building blocks by sharing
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
const wizard = rulesOf(compiledCss('src/app/contact-wizard/contact-wizard.scss'));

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
    ['.sx-btn', ['.btn-primary', '.btn-ghost', '.btn-submit', '.btn-next']],
    ['.sx-btn::before', ['.btn-primary::before', '.btn-ghost::before', '.btn-submit::before', '.btn-next::before']],
    ['.sx-btn:hover::before', ['.btn-primary:hover::before', '.btn-ghost:hover::before', '.btn-submit:hover::before']],
    ['.sx-btn:active', ['.btn-primary:active', '.btn-ghost:active', '.btn-next:active']],
    ['.sx-btn:focus-visible', ['.btn-primary:focus-visible', '.btn-ghost:focus-visible']],
    ['.sx-btn--solid', ['.btn-primary', '.btn-submit', '.btn-next']],
    ['.sx-btn--solid::before', ['.btn-primary::before', '.btn-submit::before', '.btn-next::before']],
    ['.sx-btn--solid:hover', ['.btn-primary:hover', '.btn-submit:hover', '.btn-next:hover']],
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
    const old = /\.btn-(primary|ghost|compact|submit|next)(?![\w-])/;
    const own = global.filter(r => r.selectors.some(s => old.test(s)) && !r.selectors.some(s => s.includes('.sx-')));
    for (const rule of own) {
      expect(rule.body, rule.selectors.join(',')).not.toMatch(/text-transform|Syne|translateY|letter-spacing/);
    }
  });

  /* The older pages have longer labels than the new ones ("Kostenloses
     Erstgespräch anfragen"): unbroken, that pill stuck 80px out of its box and
     made a 320px screen scroll sideways. A second line is the way out. */
  it('a long label may wrap onto a second line, centred, with air around it', () => {
    const wrap = global.filter(r => ['.btn-primary', '.btn-ghost', '.btn-submit', '.btn-next']
      .every(name => r.selectors.includes(name)) && !r.selectors.some(s => s.includes('.sx-')));
    expect(wrap).toHaveLength(1);
    expect(declarations(wrap[0])).toEqual(['line-height:1.2', 'padding-block:8px', 'text-align:center', 'white-space:normal']);
  });

  it('a disabled submit or next button dims like the enquiry form\'s', () => {
    const disabled = ruleWith(global, '.btn-submit:disabled');
    expect(disabled.selectors).toContain('.btn-next:disabled');
    expect(declarations(disabled)).toEqual(['cursor:not-allowed', 'opacity:.6']);
  });
});

describe('old message names in the new look', () => {
  /* Same values as the enquiry form's messages, except the error text: the
     contrast guard (scripts/contrast-check.mjs) keeps that on --danger. */
  it('.error-msg is the enquiry form\'s error box, with the error text in --danger', () => {
    const own = declarations(ruleWith(global, '.error-msg'));
    const model = declarations(ruleWith(wizard, '.wz-error'));
    expect(own).toContain('color:var(--danger)');
    expect(own.filter(d => !d.startsWith('color:'))).toEqual(model.filter(d => !d.startsWith('color:')));
    expect(declarations(ruleWith(global, '.error-msg a'))).toEqual(declarations(ruleWith(wizard, '.wz-error a')));
  });

  it.each([
    ['.success-msg', '.wz-done'],
    ['.success-msg .success-icon', '.wz-done__icon'],
    ['.success-msg h3', '.wz-done__title'],
    ['.success-msg p', '.wz-done__text'],
  ])('%s is drawn like %s', (old, model) => {
    expect(declarations(ruleWith(global, old))).toEqual(declarations(ruleWith(wizard, model)));
  });
});
