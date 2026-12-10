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

/** Pixels of `scroll-padding-top` on the page (styles.scss: the band under the fixed header); 0 for `auto`. */
export function scrollPaddingOf(doc: Document): number {
  const view = doc.defaultView;
  if (!view) return 0;
  return Number.parseFloat(view.getComputedStyle(doc.documentElement).scrollPaddingTop) || 0;
}

/**
 * The router puts a jump target at the very top of the window: it scrolls by
 * coordinates, which the stylesheet's scroll padding and margins do not reach, so
 * the fixed header covered the first lines of the enquiry form. This hands the
 * router the offset the browser itself uses when it scrolls to a fragment, as on a
 * fresh load with one in the address: the page's scroll padding plus the target's
 * scroll margin. Both ways land in the same place, and the stylesheet stays the
 * one place that says where.
 */
export function provideAnchorOffset(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const scroller = inject(ViewportScroller);
    const router = inject(Router);
    const doc = inject(DOCUMENT);
    scroller.setOffset(() => [
      0,
      scrollPaddingOf(doc) + scrollMarginOf(doc, router.parseUrl(router.url).fragment),
    ]);
  });
}
