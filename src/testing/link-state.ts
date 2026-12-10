import { DebugElement } from '@angular/core';
import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { expect } from 'vitest';
import { PRESET_STATE_KEY } from '../app/contact-wizard/form-preset';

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

/**
 * A click with a modifier key must leave this tab alone. Navigation is asynchronous, so
 * waiting is part of the proof: after the click the app settles, and then the address
 * is the one from before and the history entry carries no preselection of the form.
 */
export const expectModifierClickLeavesNothing = async (
  fixture: ComponentFixture<unknown>,
  link: HTMLAnchorElement,
): Promise<void> => {
  const router = TestBed.inject(Router);
  const urlBefore = router.url;
  clickWithModifier(link);
  await fixture.whenStable();
  await new Promise<void>(resolve => setTimeout(resolve));
  await fixture.whenStable();
  expect(router.url).toBe(urlBefore);
  const state: unknown = TestBed.inject(Location).getState();
  expect(typeof state === 'object' && state !== null && PRESET_STATE_KEY in state).toBe(false);
};
