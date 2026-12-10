import { DebugElement } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';

/**
 * The navigation state ([state]) of every link a selector matches, in document order:
 * what a click hands on to the page it leads to, the preselection of the enquiry form
 * among it. Undefined for a link without state and for one that is no RouterLink.
 */
export const linkStates = (fixture: ComponentFixture<unknown>, selector: string): unknown[] =>
  fixture.debugElement.queryAll(By.css(selector)).map(
    (link: DebugElement) => link.injector.get(RouterLink, null, { self: true })?.state,
  );

/** A click with a modifier key: the router leaves it to the browser, which opens a new tab. */
export const clickWithModifier = (link: HTMLAnchorElement, init: MouseEventInit = { ctrlKey: true }): void => {
  // jsdom cannot open a tab; the browser's own default stops here.
  link.addEventListener('click', event => event.preventDefault());
  link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init }));
};
