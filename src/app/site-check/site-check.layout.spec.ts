import { describe, it, expect } from 'vitest';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/**
 * Layout rules of the console's frame that jsdom cannot lay out. The screenshots
 * at 390 and 320px are the real proof; this keeps the rules from slipping away.
 */
const css = compiledCss('src/app/site-check/site-check.scss');
/** bp.down(sm): phones, where the rail shows only the step numbers. */
const PHONES = 'max-width: 699px';

/** Declarations of every rule with exactly this selector, in order. */
const declarations = (sheet: string, selector: string): string =>
  Array.from(sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, selectors]) => selectors.split(',').includes(selector))
    .map(([, , body]) => body)
    .join(';');

describe('SiteCheck layout', () => {
  it('names the step in full on phones: the status line wraps in a space kept from the start of the run', () => {
    const phones = splitMedia(css, PHONES).inside;
    const run = '.check:not([data-state=idle])';
    // The status leaves the head's line of brand and skip for a full-width line below.
    expect(declarations(phones, `${run} .check__meta`)).toContain('display:contents');
    const status = declarations(phones, `${run} .check__status`);
    expect(status).toContain('order:1');
    expect(status).toContain('flex-basis:100%');
    expect(status).toContain('white-space:normal');
    // Two lines and a 44px line above them from the first frame of a run to its end,
    // with or without the skip button, so nothing below moves.
    expect(status).toContain('min-height:2.6em');
    expect(declarations(phones, `${run} .check__brand`)).toContain('min-height:44px');
    // Not cut anywhere else either: the ellipsis rule stays outside the phone block.
    expect(declarations(phones, '.check__status')).toBe('');
  });

  it('keeps the brand on one line, dot and name together', () => {
    expect(declarations(css, '.check__brand')).toContain('flex-wrap:nowrap');
  });

  it('lets the preview items wrap instead of running into each other with larger text or wider spacing', () => {
    const preview = declarations(css, '.check__preview');
    expect(preview).toContain('display:flex');
    expect(preview).toContain('flex-wrap:wrap');
    // Equal columns as long as every name fits; never narrower than the longest word.
    const item = declarations(css, '.check__preview li');
    expect(item).toContain('flex:1 1 0');
    expect(item).toContain('min-width:min-content');
    // Two to a row on phones, still wrapping, with no fixed columns left.
    const phones = splitMedia(css, PHONES).inside;
    expect(declarations(phones, '.check__preview li')).toContain('flex-basis:45%');
    expect(declarations(phones, '.check__preview')).not.toContain('grid-template-columns');
  });

  it('shows the focus on the whole field with the amber outline of the other controls', () => {
    const focus = declarations(css, '.check__field:focus-within');
    expect(focus).toContain('outline:2px solid var(--sx-amber)');
    expect(focus).toContain('outline-offset:3px');
  });

  it('stays under the stylesheet budget', () => {
    expect(new TextEncoder().encode(css).length).toBeLessThan(6 * 1024);
  });
});
