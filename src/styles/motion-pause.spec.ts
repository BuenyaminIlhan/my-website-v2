import { describe, it, expect } from 'vitest';
import { compiledCss, splitMedia } from '../testing/compiled-css';
import { MOTION_ATTRIBUTE, MOTION_PAUSED } from '../app/motion/motion-pause';

/*
 * The footer switch marks <html> while motion is paused (app/motion/motion-pause.ts).
 * A media query cannot be flipped by script, so one global rule under that marker
 * must stop every CSS animation and transition, on elements and on their ::before
 * and ::after, and leave the finished state standing. Read from the compiled CSS.
 */
interface Rule {
  selectors: string[];
  body: string;
}

const css = compiledCss('src/styles.scss');
/** Outside every media query: the marker must work whatever the system says. */
const plain = splitMedia(splitMedia(css, 'prefers-reduced-motion: reduce').outside, 'print').outside;

const rulesOf = (source: string): Rule[] =>
  [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(m => ({
    selectors: m[1].split(',').map(s => s.trim().replace(/"/g, '')),
    // Sass keeps a space before !important even when compressing.
    body: m[2].replace(/\s+!important/g, '!important'),
  }));

const marker = `html[${MOTION_ATTRIBUTE}=${MOTION_PAUSED}]`;
const ruleFor = (selector: string): Rule | undefined =>
  rulesOf(plain).find(rule => rule.selectors.includes(selector));

describe('paused motion (global rule)', () => {
  it.each([`${marker} *`, `${marker} *::before`, `${marker} *::after`])('covers %s in one rule', selector => {
    const rule = ruleFor(selector);
    expect(rule).toBeDefined();
    expect(rule?.selectors).toEqual([`${marker} *`, `${marker} *::before`, `${marker} *::after`]);
  });

  it('cancels every transition, so a running one shows its end value at once', () => {
    expect(ruleFor(`${marker} *`)?.body).toContain('transition:none!important');
  });

  it('lets every animation jump to its last frame and stay there, endless ones included', () => {
    const body = ruleFor(`${marker} *`)?.body ?? '';
    expect(body).toContain('animation-duration:0s!important');
    expect(body).toContain('animation-delay:0s!important');
    expect(body).toContain('animation-iteration-count:1!important');
    expect(body).toContain('animation-fill-mode:forwards!important');
  });

  it('jumps instead of scrolling smoothly, like the system setting', () => {
    expect(ruleFor(marker)?.body).toContain('scroll-behavior:auto');
  });
});
