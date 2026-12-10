import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

/** Attribute on <html> while motion is paused; styles.scss stops every CSS animation and transition under it. */
export const MOTION_ATTRIBUTE = 'data-motion';
export const MOTION_PAUSED = 'paused';

type MotionListener = (paused: boolean) => void;

/**
 * The visitor's own switch for motion on the page (the footer button), next to the
 * system setting. REDUCED_MOTION answers true while it is on, so every animation
 * that asks before it starts stays still.
 *
 * Held in memory only, on purpose: it lasts while the visitor moves through the app
 * and is gone after a reload. The site keeps nothing in the browser.
 *
 * A press works inside the click itself: <html> gets or loses `data-motion="paused"`
 * and every listener (onMotionSwitch) is called before toggle() returns, so CSS and
 * running scripts stop in the same frame.
 */
@Injectable({ providedIn: 'root' })
export class MotionPause {
  private readonly root = isPlatformBrowser(inject(PLATFORM_ID)) ? inject(DOCUMENT).documentElement : null;
  private readonly state = signal(false);
  private readonly listeners = new Set<MotionListener>();

  /** True while the visitor has paused motion. */
  readonly paused = this.state.asReadonly();

  toggle(): void {
    const paused = !this.state();
    this.state.set(paused);
    if (paused) this.root?.setAttribute(MOTION_ATTRIBUTE, MOTION_PAUSED);
    else this.root?.removeAttribute(MOTION_ATTRIBUTE);
    for (const listener of [...this.listeners]) listener(paused);
  }

  /** Calls `listener` after every change. Returns the function that ends it. */
  listen(listener: MotionListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}

/**
 * Calls `react` with the new value each time the visitor presses the switch, for
 * motion that is already running then. Call it in an injection context (a
 * constructor); it ends with that component or service. Synchronous on purpose:
 * an effect would wait for the next change detection and schedule a tick of its own.
 */
export function onMotionSwitch(react: MotionListener): void {
  const stop = inject(MotionPause).listen(react);
  inject(DestroyRef).onDestroy(stop);
}
