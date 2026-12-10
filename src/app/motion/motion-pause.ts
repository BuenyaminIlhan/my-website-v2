import { Injectable, PLATFORM_ID, effect, inject, signal, untracked } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

/** Attribute on <html> while motion is paused; styles.scss stops every CSS animation and transition under it. */
export const MOTION_ATTRIBUTE = 'data-motion';
export const MOTION_PAUSED = 'paused';

/**
 * The visitor's own switch for motion on the page (the footer button), next to the
 * system setting. REDUCED_MOTION answers true while it is on, so every animation
 * that asks before it starts stays still.
 *
 * Held in memory only, on purpose: it lasts while the visitor moves through the app
 * and is gone after a reload. The site keeps nothing in the browser.
 *
 * While paused, <html> carries `data-motion="paused"`. The marker is set in the
 * same call as the state, so CSS stops in the same frame as the click.
 */
@Injectable({ providedIn: 'root' })
export class MotionPause {
  private readonly root = isPlatformBrowser(inject(PLATFORM_ID)) ? inject(DOCUMENT).documentElement : null;
  private readonly state = signal(false);

  /** True while the visitor has paused motion. */
  readonly paused = this.state.asReadonly();

  toggle(): void {
    const paused = !this.state();
    this.state.set(paused);
    if (paused) this.root?.setAttribute(MOTION_ATTRIBUTE, MOTION_PAUSED);
    else this.root?.removeAttribute(MOTION_ATTRIBUTE);
  }
}

/**
 * Calls `react` with the switch's value, once at first and again after every change,
 * for motion that is already running when the visitor presses the switch. Call it in
 * an injection context (a constructor); it ends with that component or service.
 */
export function onMotionSwitch(react: (paused: boolean) => void): void {
  const pause = inject(MotionPause);
  effect(() => {
    const paused = pause.paused();
    untracked(() => react(paused));
  });
}
