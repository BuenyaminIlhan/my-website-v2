import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/**
 * Headings that stand beside a second column must not run into it with larger text:
 * a word that does not fit its column breaks instead of crossing into the next one.
 * Words stay whole otherwise: no hyphenation here (see the mixin whole-words in
 * _page-parts.scss), only overflow-wrap. The real proof is the measurement at text
 * zoom 200 percent; this keeps the rules in place.
 */
const SHEETS = {
  'the safety heading': { path: 'src/app/home/sections/safety/safety.scss', selector: '.safe__heading', column: '.safe__lead' },
  'the questions heading': { path: 'src/app/home/sections/questions/questions.scss', selector: '.faq__heading', column: '.faq__lead' },
  'the split heading of the solution pages': { path: 'src/app/solution-page/solution-page.scss', selector: '.sp-split__heading', column: '.sp-split>*' },
  'the split heading of the software page': { path: 'src/app/software-page/software-page.scss', selector: '.sp-split__heading', column: '.sp-split>*' },
  'the split heading of the digital check page': { path: 'src/app/digital-check-page/digital-check-page.scss', selector: '.sp-split__heading', column: '.sp-split>*' },
} as const;

/** Declarations of every rule with exactly this selector, in order. */
const declarations = (sheet: string, selector: string): string =>
  Array.from(sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selectors]) => selectors.split(',').includes(selector))
    .map(([, , body]) => body)
    .join(';');

describe('headings beside a second column', () => {
  describe.each(Object.entries(SHEETS))('%s', (_name, { path, selector, column }) => {
    const css = compiledCss(path);

    it('breaks a word that does not fit its column', () => {
      expect(declarations(css, selector)).toContain('overflow-wrap:break-word');
    });

    it('keeps short words whole: no hyphenation is switched on', () => {
      expect(declarations(css, selector)).not.toMatch(/hyphens:\s*auto/);
      expect(css).not.toMatch(/hyphens:\s*auto/);
    });

    it('lets the column shrink below its longest word', () => {
      expect(declarations(css, column)).toContain('min-width:0');
    });
  });
});
