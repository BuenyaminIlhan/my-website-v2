import { DOCUMENT, ViewportScroller } from '@angular/common';
import { EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { Router } from '@angular/router';

/** Pixels of `scroll-margin-top` on the element a fragment names; 0 when there is none. */
export function scrollMarginOf(doc: Document, fragment: string | null): number {
  const target = fragment ? doc.getElementById(fragment) : null;
  const view = doc.defaultView;
  if (!target || !view) return 0;
  return Number.parseFloat(view.getComputedStyle(target).scrollMarginTop) || 0;
}

/**
 * The router puts a jump target at the very top of the window and ignores the
 * `scroll-margin-top` a stylesheet gives it, so the fixed header covered the first
 * lines of the enquiry form. This hands the router that margin as its offset: the
 * stylesheet stays the one place that says how far below the top a target lands.
 */
export function provideAnchorOffset(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const scroller = inject(ViewportScroller);
    const router = inject(Router);
    const doc = inject(DOCUMENT);
    scroller.setOffset(() => [0, scrollMarginOf(doc, router.parseUrl(router.url).fragment)]);
  });
}
