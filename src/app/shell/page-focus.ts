import { DOCUMENT } from '@angular/common';
import { DestroyRef, EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Id of the element App wraps every page in (app.html). */
export const MAIN_CONTENT_ID = 'main-content';

/** '/a/b?x=1#y' becomes '/a/b'; an empty path is the root. */
export function pathOnly(url: string): string {
  return url.split(/[?#]/, 1)[0] || '/';
}

/**
 * Moves the focus to the start of the page's content without scrolling: the next
 * Tab goes to the first control of the content, and a screen reader reads on
 * from there. `main` is not focusable by itself, so it gets tabindex -1 (focus by
 * script only, no extra Tab stop).
 */
export function focusMainContent(doc: Document): void {
  const main = doc.getElementById(MAIN_CONTENT_ID);
  if (!main) return;
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  main.focus({ preventScroll: true });
}

/**
 * After a navigation to another page the focus stayed behind: on body, or on the
 * footer link that was used while the new page showed its top, so the next Tab
 * went on from there. This moves it to the new page's content, the way the skip
 * link does. Not on the first load (the browser starts at the top of the page
 * itself), and not when only the fragment or the query changes (still the same
 * page). The scrolling stays the router's (to the top, or to the fragment's
 * target): the focus moves without scrolling.
 */
export function provideFocusOnPageChange(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const doc = inject(DOCUMENT);
    let shown: string | null = null;
    inject(Router)
      .events.pipe(filter(e => e instanceof NavigationEnd), takeUntilDestroyed(inject(DestroyRef)))
      .subscribe(e => {
        const path = pathOnly(e.urlAfterRedirects);
        const changed = shown !== null && path !== shown;
        shown = path;
        if (changed) focusMainContent(doc);
      });
  });
}
