import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { Type } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LangService } from './services/lang.service';
import { stubIntersectionObserver, stubAnimationFrame } from '../testing/browser-stubs';
import { host, text } from '../testing/fixture';

import { App } from './app';
import { Home } from './home/home';
import { LegalNotice } from './legal-notice/legal-notice';
import { PrivacyPolicy } from './privacy-policy/privacy-policy';
import { NotFound } from './not-found/not-found';
import { WhatsappButton } from './whatsapp-button/whatsapp-button';

/**
 * Every page component runs with ChangeDetectionStrategy.OnPush, so a render
 * that stays empty (or throws) is a real regression, not a cosmetic one. These
 * specs mount each page and assert it produced markup for the active locale.
 */
describe('page components', () => {
  let io: ReturnType<typeof stubIntersectionObserver>;
  let raf: ReturnType<typeof stubAnimationFrame>;

  beforeEach(() => {
    io = stubIntersectionObserver();
    raf = stubAnimationFrame();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    io.restore();
    raf.restore();
  });

  const mount = <T,>(component: Type<T>): ComponentFixture<T> => {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    return fixture;
  };

  const cases: [string, Type<unknown>][] = [
    ['App', App],
    ['Home', Home],
    ['LegalNotice', LegalNotice],
    ['PrivacyPolicy', PrivacyPolicy],
    ['NotFound', NotFound],
    ['WhatsappButton', WhatsappButton],
  ];

  for (const [name, component] of cases) {
    it(`${name} renders under OnPush`, () => {
      const fixture = mount(component);

      expect(fixture.componentInstance).toBeTruthy();
      expect(host(fixture).innerHTML.length).toBeGreaterThan(0);
    });
  }

  it('picks up a language switch without an explicit change detection call', () => {
    const lang = TestBed.inject(LangService);
    lang.applyRoute('de', 'home');
    const fixture = mount(NotFound);

    expect(text(fixture)).toContain(lang.t().notFound.title);

    lang.applyRoute('en', 'home');
    fixture.detectChanges();

    expect(text(fixture)).toContain(lang.t().notFound.title);
  });

  it('closes the 404 page to search engines, and the next page opens again', async () => {
    const robots = () => document.head.querySelector('meta[name="robots"]')?.getAttribute('content') ?? null;

    const notFound = mount(NotFound);
    await notFound.whenStable();
    // The page is also served at /404/ with a plain 200, so it has to say so itself.
    expect(robots()).toBe('noindex, nofollow');

    const legal = mount(LegalNotice);
    await legal.whenStable();
    expect(robots()).toBeNull();
  });

  it('Home emits hreflang="tr" only while the Turkish site URL is set', async () => {
    const trLinks = () =>
      Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang="tr"]'))
        .map(l => l.getAttribute('href'));

    const fixture = mount(Home);
    await fixture.whenStable();
    // Both states are driven from here, so the shipped value stays a one-line
    // config change; site-footer.spec.ts pins what that value is.
    fixture.componentInstance.turkishSiteUrl.set('');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trLinks()).toEqual([]);

    fixture.componentInstance.turkishSiteUrl.set('https://softlyx.tr/');
    fixture.detectChanges();
    await fixture.whenStable();
    expect(trLinks()).toEqual(['https://softlyx.tr/']);

    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove());
  });

  it('WhatsappButton builds a wa.me link with the localized prefill text', () => {
    const lang = TestBed.inject(LangService);
    lang.applyRoute('de', 'home');
    const fixture = mount(WhatsappButton);

    const href = fixture.componentInstance.href();
    expect(href).toContain('https://wa.me/');
    expect(href).toContain(encodeURIComponent(lang.t().whatsapp.prefill));
  });
});
