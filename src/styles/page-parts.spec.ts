import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/* The pages below the home page share their parts through one file,
   styles/_page-parts.scss. These checks keep it the one place: no page writes a
   shared rule by hand, and the shared parts come out the same on every page. */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    readFileSync(path: string, encoding: 'utf8'): string;
    existsSync(path: string): boolean;
  };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = node.getBuiltinModule('node:fs');

const PAGES = [
  'src/app/solution-page/solution-page.scss',
  'src/app/digital-check-page/digital-check-page.scss',
  'src/app/software-page/software-page.scss',
];

const source = (path: string): string => fs.readFileSync(`${node.cwd()}/${path}`, 'utf8');

/** The declarations of the first rule whose selector is exactly `selector`. */
const rule = (css: string, selector: string): string | undefined => {
  const start = css.indexOf(`${selector}{`);
  return start < 0 ? undefined : css.slice(start, css.indexOf('}', start) + 1);
};

describe('shared parts of the sub-pages', () => {
  it('live in styles/_page-parts.scss only; the old copy is gone', () => {
    expect(fs.existsSync(`${node.cwd()}/src/app/shared/_sub-page.scss`)).toBe(false);
    for (const page of PAGES) expect(source(page)).toContain("@use '../../styles/page-parts' as parts;");
  });

  it.each(PAGES)('%s writes no shared sp- rule by hand', page => {
    const handWritten = source(page)
      .split('\n')
      .filter(line => /^\.sp-[\w-]+\s*\{/.test(line) && !line.includes('@include parts.'));
    expect(handWritten).toEqual([]);
  });

  it('gives cards, rows, steps and questions the same rules on every page', () => {
    const sheets = PAGES.map(page => compiledCss(page));
    for (const selector of ['.sp-card', '.sp-card__title', '.sp-row', '.sp-steps__sub', '.sp-q__sum', '.sp-close__heading']) {
      const rules = sheets.map(css => rule(css, selector));
      expect(rules[0], selector).toBeDefined();
      expect(new Set(rules).size, selector).toBe(1);
    }
  });

  it.each(PAGES)('%s stays under the 6 kB warning budget for a component stylesheet', page => {
    expect(compiledCss(page).length).toBeLessThan(6 * 1024);
  });
});
