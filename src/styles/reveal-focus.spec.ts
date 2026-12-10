import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/**
 * An element that waits to be revealed is hidden by the class sx-reveal--pending. A
 * keyboard user who tabs into it must see it at once, so the hidden state does not
 * apply while focus is inside. The pending state carries no transition (the slide-in
 * transition belongs to sx-reveal--in), so the element is simply there.
 */
const css = compiledCss('src/styles.scss');

describe('reveal and focus', () => {
  it('hides a waiting element only while focus is not inside it', () => {
    expect(css).toMatch(/\.sx-reveal--pending:not\(:focus-within\)\{opacity:0;transform:translate3d\(0, 22px, 0\)\}/);
    // No other rule hides it unconditionally.
    const unconditional = Array.from(css.matchAll(/([^{}]+)\{[^{}]*opacity:0[^{}]*\}/g), m => m[1])
      .filter(selector => selector.split(',').includes('.sx-reveal--pending'));
    expect(unconditional).toEqual([]);
  });

  it('puts no transition on the pending state, so showing it is instant', () => {
    const pending = Array.from(css.matchAll(/([^{}]*\.sx-reveal--pending[^{}]*)\{([^{}]*)\}/g));
    for (const [, , body] of pending) expect(body).not.toContain('transition');
  });
});
