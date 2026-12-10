import { InjectionToken, PLATFORM_ID, inject, untracked } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { MotionPause } from './motion-pause';

/**
 * Answers whether motion should stay still: the system prefers reduced motion, or the
 * visitor paused it with the switch in the footer (MotionPause). Call it each time an
 * animation starts, never at construction (both can change while the page is open).
 * A plain question, not a subscription: calling it inside a computed or an effect
 * does not make that depend on the switch. Always `false` on the server, where
 * nothing animates anyway. Override it in tests.
 */
export const REDUCED_MOTION = new InjectionToken<() => boolean>('REDUCED_MOTION', {
  providedIn: 'root',
  factory: () => {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    const document = inject(DOCUMENT);
    const pause = inject(MotionPause);
    return () => {
      if (untracked(pause.paused)) return true;
      const view = isBrowser ? document.defaultView : null;
      if (typeof view?.matchMedia !== 'function') return false;
      return view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
  },
});
