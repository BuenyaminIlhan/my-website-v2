import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { appConfig } from '../app.config';
import { focusMainContent, provideFocusOnPageChange } from './page-focus';

@Component({ selector: 'app-dummy-page', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class DummyPage {}

/** The wrapper App renders around every page, plus a link outside it that holds the focus. */
function stage() {
  const doc = TestBed.inject(DOCUMENT);
  const main = doc.createElement('main');
  main.id = 'main-content';
  const link = doc.createElement('a');
  link.href = '/elsewhere';
  doc.body.append(link, main);
  link.focus();
  const focus = vi.spyOn(main, 'focus');
  return { doc, main, link, focus };
}

function setUp(providers: (Provider | EnvironmentProviders)[] = [provideRouter([{ path: '**', component: DummyPage }]), provideFocusOnPageChange()]) {
  TestBed.configureTestingModule({ providers });
  return TestBed.inject(Router);
}

describe('focus after a page change', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.inject(DOCUMENT).body.replaceChildren();
  });

  it('moves the focus to the main content without scrolling, like the skip link', () => {
    const { doc, main, focus } = stage();
    focusMainContent(doc);
    expect(doc.activeElement).toBe(main);
    expect(main.getAttribute('tabindex')).toBe('-1');
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('does nothing where the page has no main content', () => {
    const doc = TestBed.inject(DOCUMENT);
    expect(() => focusMainContent(doc)).not.toThrow();
  });

  it('leaves the focus alone on the first load', async () => {
    const router = setUp();
    const { doc, link } = stage();
    await router.navigateByUrl('/anfrage-assistent');
    expect(doc.activeElement).toBe(link);
  });

  it('moves the focus to the main content after a navigation to another page', async () => {
    const router = setUp();
    await router.navigateByUrl('/');
    const { doc, main, focus } = stage();
    await router.navigateByUrl('/anfrage-assistent');
    expect(doc.activeElement).toBe(main);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('also when the new page is opened at a fragment: the router still scrolls to it', async () => {
    const router = setUp();
    await router.navigateByUrl('/website-erstellen-lassen');
    const { doc, main } = stage();
    await router.navigateByUrl('/#contact');
    expect(doc.activeElement).toBe(main);
  });

  it('leaves the focus alone when only the fragment or the query changes', async () => {
    const router = setUp();
    await router.navigateByUrl('/');
    const { doc, link } = stage();
    await router.navigateByUrl('/#weg');
    await router.navigateByUrl('/?ref=x#kontakt');
    expect(doc.activeElement).toBe(link);
  });

  it('is part of the application', async () => {
    const router = setUp([...appConfig.providers]);
    router.resetConfig([{ path: '**', component: DummyPage }]);
    await router.navigateByUrl('/');
    const { doc, main } = stage();
    await router.navigateByUrl('/blog');
    expect(doc.activeElement).toBe(main);
  });
});
