import { describe, it, expect } from 'vitest';
import { compiledCss, splitMedia } from '../../../../testing/compiled-css';

/**
 * Layout rules of the desk that jsdom cannot lay out. The two positions share one box,
 * so its height must come from the list (which grows with the text) and not be fixed:
 * with larger text the last row would be cut by the box's hidden overflow.
 */
const css = compiledCss('src/app/home/sections/desk-switch/desk-switch.scss');

/** Declarations of every rule with exactly this selector, in order. */
const declarations = (sheet: string, selector: string): string =>
  Array.from(sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selectors]) => selectors.split(',').includes(selector))
    .map(([, , body]) => body)
    .join(';');

describe('HomeDeskSwitch layout', () => {
  it('gives the desk a least height and lets it grow, so larger text is never cut', () => {
    const desk = declarations(css, '.desk');
    expect(desk).toContain('min-height:var(--h)');
    expect(desk).not.toMatch(/(^|;)height:var\(--h\)/);
  });

  it('keeps the list in the flow of the desk, so that it sets the height', () => {
    const list = declarations(css, '.list');
    expect(list).not.toContain('position:absolute');
    expect(list).toContain('margin:var(--lt) auto');
  });

  it('lets the two positions share one grid cell, so switching moves nothing', () => {
    expect(declarations(css, '.desk')).toContain('display:grid');
    expect(declarations(css, '.notes')).toContain('grid-area:1/1');
    expect(declarations(css, '.list')).toContain('grid-area:1/1');
  });

  it('still lays the desk out flat without script', () => {
    const flat = splitMedia(css, 'scripting: none').inside;
    expect(declarations(flat, '.desk')).toContain('display:block');
    expect(declarations(flat, '.desk')).toContain('min-height:0');
  });

  it('stays under the stylesheet budget', () => {
    expect(new TextEncoder().encode(css).length).toBeLessThan(6 * 1024);
  });
});
