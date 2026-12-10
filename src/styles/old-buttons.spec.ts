import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

interface Rule { selectors: string[]; body: string }

/** Innermost blocks of compressed CSS: selector list and declarations. */
const rulesOf = (css: string): Rule[] =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({
    selectors: m[1].split(',').map(s => s.trim()),
    body: m[2],
  }));

const global = rulesOf(compiledCss('src/styles.scss'));

/* Names no template uses any more (the enquiry form, the service pages and the
   guides carry the sx-* building blocks). Generic as they are, a leftover rule would
   catch the next component that happens to pick one of them. */
describe('retired global names', () => {
  it.each(['.btn-submit', '.btn-next', '.error-msg', '.success-msg', '.success-icon', '.privacy-note', '.service-page',
    '.btn-primary', '.btn-ghost', '.btn-compact', '.section-padding', '.legal-page', '.blog-page'])(
    '%s has no rule in the global stylesheet', name => {
      const word = new RegExp(name.replace('.', '\\.') + '(?![\\w-])');
      expect(global.filter(r => r.selectors.some(s => word.test(s))).map(r => r.selectors.join(','))).toEqual([]);
    },
  );
});
