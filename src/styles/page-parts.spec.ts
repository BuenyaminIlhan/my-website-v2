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

/**
 * Every rule of a page stylesheet whose selector names a shared sp- class and that
 * does more than hand the whole block to one mixin of the parts file. Reads the
 * source without comments and takes every selector before a brace, so a state
 * (:hover), an indented or nested rule and a list of selectors count as well.
 */
function handWrittenSharedRules(scss: string): string[] {
  const code = scss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');
  const found: string[] = [];
  for (const match of code.matchAll(/([^;{}]+)\{/g)) {
    const selector = match[1].trim();
    if (!/\.sp-[\w-]/.test(selector)) continue;
    const start = (match.index ?? 0) + match[0].length;
    const body = code.slice(start, code.indexOf('}', start));
    const delegated = /^\.sp-[\w-]+$/.test(selector) && /^\s*@include parts\.[\w-]+(\([^)]*\))?;\s*$/.test(body);
    if (!delegated) found.push(selector.replace(/\s+/g, ' '));
  }
  return found;
}

describe('the check for hand-written shared rules', () => {
  it('finds a state, an indented or nested rule and a list of selectors', () => {
    const sample = [
      '.sp-card:hover { color: red; }',
      '  .sp-row { margin: 0; }',
      '.sol-moments {',
      '  &.sp-note { padding: 0; }',
      '}',
      '.sol-x, .sp-q__sum { gap: 0; }',
      '.sp-a,',
      '.sp-b { @include parts.row; }',
      '.sp-text { @include parts.text; color: red; }',
    ].join('\n');
    expect(handWrittenSharedRules(sample)).toEqual([
      '.sp-card:hover', '.sp-row', '&.sp-note', '.sol-x, .sp-q__sum', '.sp-a, .sp-b', '.sp-text',
    ]);
  });

  it('lets a whole block handed to one mixin pass, and comments and mixin arguments with it', () => {
    const sample = [
      '/* The shared parts (.sp-card { }) come from the parts file. */',
      '// .sp-row { margin: 0; }',
      '.sp-row { @include parts.row; }',
      '.sp-grid { @include parts.grid(2); }',
      "@include parts.card('.sp-card');",
      '.sol-steps { @include parts.grid(3); }',
    ].join('\n');
    expect(handWrittenSharedRules(sample)).toEqual([]);
  });
});

describe('shared parts of the sub-pages', () => {
  it('live in styles/_page-parts.scss only; the old copy is gone', () => {
    expect(fs.existsSync(`${node.cwd()}/src/app/shared/_sub-page.scss`)).toBe(false);
    for (const page of PAGES) expect(source(page)).toContain("@use '../../styles/page-parts' as parts;");
  });

  it.each(PAGES)('%s writes no shared sp- rule by hand', page => {
    expect(handWrittenSharedRules(source(page))).toEqual([]);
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
