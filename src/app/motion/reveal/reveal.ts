import { DestroyRef, Directive, ElementRef, afterNextRender, inject, input } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { REDUCED_MOTION } from '../reduced-motion';
import { RevealObserver } from './reveal-observer';

export const REVEAL_PENDING_CLASS = 'sx-reveal--pending';
export const REVEAL_IN_CLASS = 'sx-reveal--in';
export const REVEAL_STEP_ATTRIBUTE = 'data-sx-reveal-step';
const MAX_STEP = 5;
/** Length of the slide-in and of one stagger step; keep in step with styles/_next-base.scss. */
export const REVEAL_DURATION_MS = 1000;
export const REVEAL_STEP_MS = 90;

/** Anything that is not a number from 0 to 5 counts as 0; larger numbers are capped. */
function toStep(value: unknown): number {
  if (typeof value !== 'number' && typeof value !== 'string') return 0;
  const step = Math.floor(Number(value));
  if (!Number.isFinite(step) || step < 0) return 0;
  return Math.min(step, MAX_STEP);
}

/**
 * Fades and slides an element in when it scrolls into view.
 *
 *   <section sxReveal>...</section>
 *   <li sxReveal="2">...</li>        (stagger step 0 to 5, 90 ms each)
 *   <li [sxReveal]="i">...</li>
 *
 * Safe by default: the server, a browser without IntersectionObserver and visitors
 * with reduced motion get the element exactly as rendered, no class at all. In the
 * browser the position is read once after the first render. Elements already in or
 * above the viewport stay visible; only elements below it are hidden and revealed
 * later. The styles live in styles/_next-base.scss.
 */
// The attribute is named sxReveal on purpose (shared look of the relaunch, prefix sx).
// eslint-disable-next-line @angular-eslint/directive-selector
@Directive({ selector: '[sxReveal]' })
export class Reveal {
  /** Stagger step, 0 to 5. */
  readonly step = input(0, { alias: 'sxReveal', transform: toStep });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly doc = inject(DOCUMENT);
  private readonly observer = inject(RevealObserver);
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private tidy: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Browser only (never runs on the server); skipped if destroyed before the first render.
    afterNextRender(() => this.setUp());
    inject(DestroyRef).onDestroy(() => {
      this.observer.unobserve(this.host);
      if (this.tidy !== null) clearTimeout(this.tidy);
    });
  }

  private setUp(): void {
    if (this.prefersReducedMotion() || !this.observer.supported) return;
    const viewportHeight = this.doc.defaultView?.innerHeight ?? 0;
    if (this.host.getBoundingClientRect().top < viewportHeight) return;
    this.host.setAttribute(REVEAL_STEP_ATTRIBUTE, String(this.step()));
    this.host.classList.add(REVEAL_PENDING_CLASS);
    this.observer.observe(this.host, () => this.show());
  }

  private show(): void {
    this.host.classList.remove(REVEAL_PENDING_CLASS);
    this.host.classList.add(REVEAL_IN_CLASS);
    // The transition and its delay must not outlive the slide-in: left on the element
    // they would slow down its own hover and focus effects for good.
    const over = REVEAL_DURATION_MS + this.step() * REVEAL_STEP_MS + 50;
    this.tidy = setTimeout(() => {
      this.tidy = null;
      this.host.classList.remove(REVEAL_IN_CLASS);
      this.host.removeAttribute(REVEAL_STEP_ATTRIBUTE);
    }, over);
  }
}
