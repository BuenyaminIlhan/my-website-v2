import { describe, expect, it } from 'vitest';
import { compiledCss, splitMedia } from '../../../testing/compiled-css';

/**
 * The German menu needs about 880px of bar: with the page margins it fits from
 * roughly 1000px of window. Between 900 and 1010px it used to break two links
 * onto a second line and squeeze the contact button below its label. What a DOM
 * test cannot see is pinned here; the measuring in a real browser is
 * scripts/layout-check.mjs.
 */
describe('site header layout', () => {
  const css = compiledCss('src/app/shell/site-header/site-header.scss');
  /* 999px at the browser's default 16px. In em the switch follows the text: with
     Firefox's "zoom text only" at 200% the row needs twice the room and the
     menu button takes over below 1998px. */
  const narrow = splitMedia(css, 'max-width: 62.4375em');

  it('offers the menu button on every window too narrow for the German menu', () => {
    expect(narrow.inside).toMatch(/\.menu-btn\{[^}]*display:inline-flex/);
    expect(narrow.inside).toMatch(/\.nav\{[^}]*position:absolute/);
    expect(css).not.toContain('max-width: 899px');
  });

  it('sets the switch to the menu button in em, so that it follows the size of the text', () => {
    expect(css).not.toContain('max-width: 999px');
    expect(narrow.inside).not.toBe('');
  });

  it('shows one copy of the language switch at a time: before the menu button on narrow windows, after the menu on wide ones', () => {
    expect(narrow.outside).toMatch(/\.lang--bar\{[^}]*display:none/);
    expect(narrow.inside).toMatch(/\.lang--bar\{[^}]*display:flex/);
    expect(narrow.inside).toMatch(/\.lang--row\{[^}]*display:none/);
  });

  it('does not reorder the bar: the order on screen is the order of the markup, so Tab follows it', () => {
    expect(css).not.toMatch(/[{;]order:/);
  });

  it('never breaks a menu entry or the contact button onto a second line', () => {
    expect(narrow.outside).toMatch(/\.nl\{[^}]*white-space:nowrap/);
    expect(narrow.outside).toMatch(/\.nav \.sx-btn\{[^}]*white-space:nowrap/);
  });

  it('closes the gaps of the menu where the bar is short', () => {
    expect(narrow.outside).toMatch(/\.nav\{[^}]*gap:clamp\(22px,2\.6vw,34px\)/);
  });
});
