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
    readdirSync(path: string, options: { recursive: true }): string[];
  };
  getBuiltinModule(id: 'node:module'): { createRequire(from: string): (id: string) => unknown };
}
interface SassCompiler {
  compileString(source: string, options: { loadPaths: string[]; style: 'expanded' }): { css: string };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = node.getBuiltinModule('node:fs');

/** Every component stylesheet under src/app that uses the parts file: a new page is covered without a list to keep. */
const PAGES = fs
  .readdirSync(`${node.cwd()}/src/app`, { recursive: true })
  .filter(file => file.endsWith('.scss'))
  .map(file => `src/app/${file}`)
  .filter(file => fs.readFileSync(`${node.cwd()}/${file}`, 'utf8').includes("styles/page-parts'"))
  .sort();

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

const withoutComments = (scss: string): string =>
  scss.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/[^\n]*/g, '$1');

/** `prop:value` without spaces, `0.5` as `.5`, so source and compiled text compare. */
const normalise = (declaration: string): string =>
  declaration.replace(/\s+/g, '').replace(/(^|[^\d])0\./g, '$1.').toLowerCase();

/**
 * The declarations written directly inside each block of a stylesheet (nested blocks
 * count separately); `@include` lines and selectors are not declarations.
 */
function literalBlocks(code: string): string[][] {
  const frames: { lit: string }[] = [{ lit: '' }];
  const blocks: string[][] = [];
  const close = (frame: { lit: string }): void => {
    blocks.push(frame.lit.split(';').map(normalise).filter(d => /^[a-z-]+:[^{}]+$/.test(d)));
  };
  for (const char of code) {
    const top = frames[frames.length - 1];
    if (char === '{') {
      top.lit = top.lit.slice(0, top.lit.lastIndexOf(';') + 1);
      frames.push({ lit: '' });
    } else if (char === '}') {
      close(frames.pop() ?? top);
    } else {
      top.lit += char;
    }
  }
  return blocks;
}

/** Every mixin of the parts file, included once with dummy arguments, compiled. */
function sharedRuleSets(): string[][] {
  const parts = source('src/styles/_page-parts.scss');
  // A mixin with required parameters (the class names of its parts) is included at the
  // root with dummy classes; one without them inside a dummy rule.
  const includes = [...parts.matchAll(/@mixin ([\w-]+)(?:\(([^)]*)\))?/g)].map(([, name, params]) => {
    const required = (params ?? '').split(',').filter(param => param.trim() && !param.includes(':'));
    const args = required.map((_, i) => `'.x${i}'`).join(', ');
    return required.length ? `@include parts.${name}(${args});` : `.x { @include parts.${name}; }`;
  });
  const load = node.getBuiltinModule('node:module').createRequire(`${node.cwd()}/`);
  const sass = load('sass') as SassCompiler;
  const css = sass.compileString(`@use 'page-parts' as parts;\n${includes.join('\n')}`, {
    loadPaths: [`${node.cwd()}/src/styles`],
    style: 'expanded',
  }).css;
  return literalBlocks(css).filter(set => set.length >= 2);
}

/**
 * The blocks of a page stylesheet that write, by hand, every declaration of a shared
 * rule (two or more). Works for any class prefix: it compares what a rule does, not
 * what it is called.
 */
function handCopiesOfSharedRules(scss: string, shared: string[][]): string[][] {
  return literalBlocks(withoutComments(scss)).filter(block =>
    shared.some(set => set.every(declaration => block.includes(declaration))),
  );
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

describe('the check for hand copies of shared declarations', () => {
  const shared = sharedRuleSets();

  it('knows the shared rules, among them the title that never breaks a word', () => {
    expect(shared.length).toBeGreaterThan(10);
    expect(shared).toContainEqual(expect.arrayContaining(['hyphens:manual', 'overflow-wrap:normal']));
  });

  it('catches a copy with any class prefix, and lets a block that only includes mixins pass', () => {
    const copy = '.xx-title { margin-top: 20px; hyphens: manual; overflow-wrap: normal; }';
    expect(handCopiesOfSharedRules(copy, shared)).toHaveLength(1);
    const delegated = '.xx-title { margin-top: 20px; @include parts.whole-words; }';
    expect(handCopiesOfSharedRules(delegated, shared)).toEqual([]);
  });

  /* A copy of a shared rule, planted at the end of the page's real stylesheet. */
  const PLANTED = [
    '.zz-card { padding: clamp(24px, 2.6vw, 34px); border: 1px solid var(--sx-line); border-radius: var(--sx-radius-lg); background: var(--sx-surface); }',
    '.zz-title { hyphens: manual; overflow-wrap: normal; }',
    '.zz-cta .sx-btn { max-width: 100%; padding-block: 14px; white-space: normal; text-align: center; line-height: 1.25; }',
    '.zz-back { display: inline-flex; min-height: 44px; gap: var(--sx-space-2); margin-bottom: 20px; color: var(--sx-muted); text-decoration: none; }',
  ];

  it.each(PAGES)('%s writes no shared rule by hand', page => {
    expect(handCopiesOfSharedRules(source(page), shared)).toEqual([]);
  });

  it.each(PAGES.flatMap(page => PLANTED.map(plant => [page, plant] as const)))(
    'sees a copy planted in %s: %s',
    (page, plant) => {
      expect(handCopiesOfSharedRules(`${source(page)}\n${plant}`, shared).length).toBeGreaterThan(0);
    },
  );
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
      const rules = sheets.map(css => rule(css, selector)).filter(found => found !== undefined);
      expect(rules.length, selector).toBeGreaterThan(1);
      expect(new Set(rules).size, selector).toBe(1);
    }
  });

  it.each(PAGES)('%s stays under the 6 kB warning budget for a component stylesheet', page => {
    expect(compiledCss(page).length).toBeLessThan(6 * 1024);
  });
});
