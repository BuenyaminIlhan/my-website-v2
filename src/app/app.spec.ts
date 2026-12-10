import { describe, it, expect } from 'vitest';
import { Location } from '@angular/common';
import { SpyLocation, provideLocationMocks } from '@angular/common/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { host } from '../testing/fixture';

/**
 * Every page gets the same header and footer, already on the very first render,
 * before any guard or navigation has run. Each test sets the address the way the
 * server and the browser provide it and renders once, with no navigation.
 */
function firstRender(initialPath: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
  (TestBed.inject(Location) as SpyLocation).setInitialPath(initialPath);
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  return host(fixture);
}

const headers = (el: HTMLElement) => ({
  next: el.querySelectorAll('app-site-header').length,
  current: el.querySelector('app-header') !== null,
});

const footers = (el: HTMLElement) => ({
  next: el.querySelectorAll('app-site-footer').length,
  current: el.querySelector('app-footer') !== null,
});

const PAGES = ['/', '/en', '/sorglos-paket', '/en/website-development', '/blog', '/legal-notice', '/404', '/no-such-page'];

describe('App header and footer', () => {
  it.each(PAGES)('renders the one new header and footer and none of the old ones at %s', path => {
    const el = firstRender(path);
    expect(headers(el)).toEqual({ next: 1, current: false });
    expect(footers(el)).toEqual({ next: 1, current: false });
  });

  it.each(PAGES)('keeps the main content wrapper, between header and footer, without extra offset at %s', path => {
    const el = firstRender(path);
    const main = el.querySelector('main#main-content.page-content');
    expect(main).not.toBeNull();
    expect(main?.getAttribute('style')).toBeNull();
    expect(main?.previousElementSibling?.tagName.toLowerCase()).toBe('app-site-header');
    expect(main?.nextElementSibling?.tagName.toLowerCase()).toBe('app-site-footer');
  });

  it('keeps the new header and footer through client-side navigation', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes), provideLocationMocks()] });
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    for (const url of ['/', '/en/care-free-package', '/blog']) {
      await router.navigateByUrl(url);
      fixture.detectChanges();
      expect(headers(host(fixture))).toEqual({ next: 1, current: false });
      expect(footers(host(fixture))).toEqual({ next: 1, current: false });
    }
  });

  it.each(PAGES)('puts the help button next to the WhatsApp button, closed, at %s', path => {
    const el = firstRender(path);
    const panel = el.querySelector('app-help-panel');
    expect(panel?.previousElementSibling?.tagName.toLowerCase()).toBe('app-whatsapp-button');
    expect(panel?.querySelector('button.hp-fab')?.getAttribute('aria-expanded')).toBe('false');
    expect(panel?.querySelector<HTMLElement>('#help-panel')?.hidden).toBe(true);
    expect(panel?.querySelector('app-help-panel-content')).toBeNull();
  });
});
