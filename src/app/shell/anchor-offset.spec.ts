import { DOCUMENT, ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { appConfig } from '../app.config';
import { provideAnchorOffset, scrollMarginOf } from './anchor-offset';

/** Adds a jump target whose stylesheet margin is `margin`, and records where the window is scrolled to. */
function stage(id: string, margin: string) {
  const doc = TestBed.inject(DOCUMENT);
  const target = doc.createElement('div');
  target.id = id;
  doc.body.appendChild(target);
  const real = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) =>
    element === target ? ({ scrollMarginTop: margin } as CSSStyleDeclaration) : real(element, pseudo),
  );
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  return { doc, target, scrollTo };
}

function landedAt(scrollTo: ReturnType<typeof stage>['scrollTo']): number | undefined {
  // The spy is typed by the (x, y) overload; the router passes the options form.
  const options: unknown = scrollTo.mock.calls.at(-1)?.[0];
  return (options as ScrollToOptions | undefined)?.top;
}

describe('anchor offset', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.inject(DOCUMENT).body.replaceChildren();
  });

  it('reads the scroll margin a stylesheet gives the target of a fragment', () => {
    const { doc } = stage('form', '84px');
    expect(scrollMarginOf(doc, 'form')).toBe(84);
  });

  it('is zero without a fragment, for an unknown target and for a target without a margin', () => {
    const { doc } = stage('plain', '');
    expect(scrollMarginOf(doc, null)).toBe(0);
    expect(scrollMarginOf(doc, 'missing')).toBe(0);
    expect(scrollMarginOf(doc, 'plain')).toBe(0);
  });

  it('lets a jump land below the fixed header by the margin of its target', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideAnchorOffset()] });
    const { scrollTo } = stage('form', '84px');
    await TestBed.inject(Router).navigateByUrl('/#form');

    TestBed.inject(ViewportScroller).scrollToAnchor('form');

    // jsdom lays nothing out: the target sits at 0, so the margin alone decides.
    expect(landedAt(scrollTo)).toBe(-84);
  });

  it('keeps a target without a margin at the top of the window', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideAnchorOffset()] });
    const { scrollTo } = stage('section', '0px');
    await TestBed.inject(Router).navigateByUrl('/#section');

    TestBed.inject(ViewportScroller).scrollToAnchor('section');

    expect(landedAt(scrollTo)).toBe(0);
  });

  it('is part of the application: the enquiry form is not hidden behind the header', () => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    const { scrollTo } = stage('contact', '84px');
    vi.spyOn(TestBed.inject(Router), 'url', 'get').mockReturnValue('/#contact');

    TestBed.inject(ViewportScroller).scrollToAnchor('contact');

    expect(landedAt(scrollTo)).toBe(-84);
  });
});
