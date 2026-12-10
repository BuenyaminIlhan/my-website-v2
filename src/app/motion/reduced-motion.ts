import { InjectionToken, PLATFORM_ID, inject } from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';

/**
 * Answers whether the visitor prefers reduced motion. Call it each time an animation
 * starts, never at construction (the preference can change while the page is open).
 * Always `false` on the server, where nothing animates anyway. Override it in tests.
 */
export const REDUCED_MOTION = new InjectionToken<() => boolean>('REDUCED_MOTION', {
  providedIn: 'root',
  factory: () => {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    const document = inject(DOCUMENT);
    return () => {
      const view = isBrowser ? document.defaultView : null;
      if (typeof view?.matchMedia !== 'function') return false;
      return view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
  },
});
