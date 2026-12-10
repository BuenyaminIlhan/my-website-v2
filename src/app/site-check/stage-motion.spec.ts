import { describe, it, expect } from 'vitest';

/**
 * The stage and its page sketch move only when the visitor allows motion: every
 * transition of those two stylesheets lives inside
 * `@media (prefers-reduced-motion: no-preference)`. Read from the compiled CSS, as
 * in testing/keyframe-scope.spec.ts (Node modules through process.getBuiltinModule,
 * Sass through Node's own require).
 */
interface SassCompiler {
  compile(path: string, options: { style: 'compressed' }): { css: string };
}
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:module'): {
    createRequire(from: string): (id: string) => unknown;
  };
}
const nodeProcess = (globalThis as unknown as { process: NodeBuiltins }).process;
const requireFromRoot = nodeProcess.getBuiltinModule('node:module').createRequire(nodeProcess.cwd() + '/');

/** Sass writes `@media(prefers-reduced-motion: no-preference){` when compressing. */
const MOTION_OK = /@media ?\(prefers-reduced-motion: ?no-preference\)\{/;
const SHEETS = ['check-stage/check-stage.scss', 'check-wireframe/check-wireframe.scss'];
/** The warning budget for a component stylesheet in angular.json. */
const BUDGET_BYTES = 6 * 1024;

function compile(sheet: string): string {
  const sass = requireFromRoot('sass') as SassCompiler;
  return sass.compile(`${nodeProcess.cwd()}/src/app/site-check/${sheet}`, { style: 'compressed' }).css;
}

/** The stylesheet without its motion-allowed blocks (matched by brace depth). */
function withoutMotionBlocks(css: string): string {
  let rest = css;
  for (let start = rest.search(MOTION_OK); start >= 0; start = rest.search(MOTION_OK)) {
    let depth = 0;
    let end = rest.indexOf('{', start);
    do {
      if (rest[end] === '{') depth++;
      if (rest[end] === '}') depth--;
      end++;
    } while (depth > 0 && end < rest.length);
    rest = rest.slice(0, start) + rest.slice(end);
  }
  return rest;
}

describe('stage motion', () => {
  it('strips only the motion-allowed blocks', () => {
    const block = '@media(prefers-reduced-motion: no-preference){.b{transition:opacity 1s}.c{top:0}}';
    expect(withoutMotionBlocks(`.a{color:red}${block}.d{top:1px}${block}`)).toBe('.a{color:red}.d{top:1px}');
  });

  it.each(SHEETS)('%s transitions only when motion is allowed', sheet => {
    const css = compile(sheet);
    expect(css).toMatch(MOTION_OK);
    expect(withoutMotionBlocks(css).match(/[^{};]*transition[^;}]*/g) ?? []).toEqual([]);
  });

  it.each(SHEETS)('%s stays under the stylesheet budget', sheet => {
    expect(new TextEncoder().encode(compile(sheet)).length).toBeLessThan(BUDGET_BYTES);
  });
});
