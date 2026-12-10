import { describe, it, expect } from 'vitest';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/**
 * The stage and its page sketch move only when the visitor allows motion: every
 * transition of those two stylesheets lives inside
 * `@media (prefers-reduced-motion: no-preference)`. Read from the compiled CSS.
 */
const MOTION_OK = 'prefers-reduced-motion: no-preference';
const SHEETS = ['check-stage/check-stage.scss', 'check-wireframe/check-wireframe.scss'];
/** The warning budget for a component stylesheet in angular.json. */
const BUDGET_BYTES = 6 * 1024;

const compile = (sheet: string) => compiledCss(`src/app/site-check/${sheet}`);

describe('stage motion', () => {
  it('splits the motion-allowed blocks from the rest', () => {
    const block = `@media(${MOTION_OK}){.b{transition:opacity 1s}.c{top:0}}`;
    expect(splitMedia(`.a{color:red}${block}.d{top:1px}${block}`, MOTION_OK)).toEqual({
      inside: '.b{transition:opacity 1s}.c{top:0}.b{transition:opacity 1s}.c{top:0}',
      outside: '.a{color:red}.d{top:1px}',
    });
  });

  it.each(SHEETS)('%s transitions only when motion is allowed', sheet => {
    const { inside, outside } = splitMedia(compile(sheet), MOTION_OK);
    expect(inside).toContain('transition:');
    expect(outside.match(/[^{};]*transition[^;}]*/g) ?? []).toEqual([]);
  });

  it.each(SHEETS)('%s stays under the stylesheet budget', sheet => {
    expect(new TextEncoder().encode(compile(sheet)).length).toBeLessThan(BUDGET_BYTES);
  });
});
