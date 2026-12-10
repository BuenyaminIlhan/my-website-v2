import { describe, it, expect } from 'vitest';
import { Location } from '@angular/common';
import { SpyLocation, provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { host } from '../testing/fixture';

/**
 * The header is chosen from the address alone, so the very first render already has
 * the right one, before any guard or navigation has run. Each test sets the address
 * the way the server and the browser provide it and renders once, with no navigation.
 */
function firstRender(initialPath: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  (TestBed.inject(Location) as SpyLocation).setInitialPath(initialPath);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  return host(fixture);
}

const headers = (el: HTMLElement) => ({
  next: el.querySelector('app-site-header') !== null,
  current: el.querySelector('app-header') !== null,
});

const footers = (el: HTMLElement) => ({
  next: el.querySelector('app-site-footer') !== null,
  current: el.querySelector('app-footer') !== null,
});

describe('App header and footer choice', () => {
  it.each(['/vorschau', '/vorschau/', '/en/vorschau', '/en/vorschau/'])(
    'renders only the new header and footer on first render at %s',
    path => {
      const el = firstRender(path);
      expect(headers(el)).toEqual({ next: true, current: false });
      expect(footers(el)).toEqual({ next: true, current: false });
    },
  );

  it.each(['/', '/en', '/sorglos-paket', '/en/website-development', '/blog', '/legal-notice'])(
    'renders only the current header and footer on first render at %s',
    path => {
      const el = firstRender(path);
      expect(headers(el)).toEqual({ next: false, current: true });
      expect(footers(el)).toEqual({ next: false, current: true });
    },
  );

  it.each(['/vorschau', '/'])('keeps the main content wrapper without extra offset at %s', path => {
    const main = firstRender(path).querySelector('main#main-content.page-content');
    expect(main).not.toBeNull();
    expect(main?.getAttribute('style')).toBeNull();
  });

  it('follows client-side navigation in both directions', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();
    expect(headers(host(fixture)).current).toBe(true);
    expect(footers(host(fixture)).current).toBe(true);

    await router.navigateByUrl('/vorschau');
    fixture.detectChanges();
    expect(headers(host(fixture))).toEqual({ next: true, current: false });
    expect(footers(host(fixture))).toEqual({ next: true, current: false });

    await router.navigateByUrl('/en/care-free-package');
    fixture.detectChanges();
    expect(headers(host(fixture))).toEqual({ next: false, current: true });
    expect(footers(host(fixture))).toEqual({ next: false, current: true });
  });
});
