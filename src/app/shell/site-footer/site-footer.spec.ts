import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteFooter } from './site-footer';
import { Footer } from '../../footer/footer';
import { LangService } from '../../services/lang.service';
import { Lang } from '../../i18n/translations';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { SITE_CONFIG } from '../../config/site.config';
import { host } from '../../../testing/fixture';
import { namesOwner } from '../../../testing/owner-name';

describe('SiteFooter', () => {
  let fixture: ComponentFixture<SiteFooter>;

  const el = () => host(fixture);
  const anchors = () => Array.from(el().querySelectorAll<HTMLAnchorElement>('a'));
  const hrefs = () => anchors().map(a => a.getAttribute('href'));

  function create(lang: Lang) {
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(SiteFooter);
    fixture.detectChanges();
  }

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  describe.each([
    ['de', shellDe],
    ['en', shellEn],
  ] as const)('%s', (lang, texts) => {
    beforeEach(() => create(lang));

    it('says who it is and that the site works without cookies and tracking', () => {
      expect(el().querySelector('.wm')?.textContent).toContain('softlyx');
      expect(el().textContent).toContain(texts.footer.tagline);
      expect(el().textContent).toContain(texts.footer.noTracking);
    });

    it('is a footer landmark with named navigations and real links only', () => {
      expect(el().querySelector('footer')).not.toBeNull();
      const navs = Array.from(el().querySelectorAll('nav'));
      expect(navs.length).toBeGreaterThanOrEqual(2);
      for (const nav of navs) {
        const heading = el().querySelector('#' + nav.getAttribute('aria-labelledby'));
        expect(heading?.textContent?.trim()).toBeTruthy();
      }
      for (const a of anchors()) {
        expect(a.getAttribute('href')).toBeTruthy();
        expect(a.textContent?.trim()).toBeTruthy();
      }
    });

    it('keeps the owner name out of everything a reader or a snippet sees', () => {
      expect(namesOwner(el().textContent ?? '')).toBe(false);
      expect(el().querySelector('a[href^="mailto:"]')).toBeNull();
    });

    it('uses no inline styles', () => {
      expect(el().querySelector('[style]')).toBeNull();
    });

    it('opens the Turkish site safely and marks its language', () => {
      const link = el().querySelector<HTMLAnchorElement>('a.site-switch') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(SITE_CONFIG.turkishSiteUrl);
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('hreflang')).toBe('tr');
      expect(link.getAttribute('lang')).toBe('tr');
      expect(link.textContent?.trim()).toBe(texts.footer.turkishSite);
    });
  });

  it('links the legal pages, the guide and the page for tradespeople in German', () => {
    create('de');
    expect(hrefs()).toEqual(expect.arrayContaining([
      '/legal-notice', '/privacy-policy', '/blog', '/website-fuer-handwerker',
    ]));
  });

  it('has no guide and no tradespeople link in English', () => {
    create('en');
    expect(hrefs()).not.toContain('/en/blog');
    expect(hrefs()).not.toContain('/blog');
    expect(hrefs().some(h => h?.includes('handwerker'))).toBe(false);
    expect(hrefs()).toEqual(expect.arrayContaining(['/en/legal-notice', '/en/privacy-policy']));
  });

  it('drops the Turkish link when the site is not configured', () => {
    create('de');
    fixture.componentInstance.turkishSiteUrl.set('');
    fixture.detectChanges();
    expect(el().querySelector('a.site-switch')).toBeNull();
    expect(el().textContent).not.toContain('Türkçe');
  });

  /** The page links of the footers every other page still shows, by language. */
  describe.each(['de', 'en'] as const)('old against new in %s', lang => {
    it('keeps every page link of the current footer', () => {
      TestBed.inject(LangService).applyRoute(lang, 'home');
      const oldFixture = TestBed.createComponent(Footer);
      oldFixture.detectChanges();
      const newFixture = TestBed.createComponent(SiteFooter);
      newFixture.detectChanges();

      // Left out on purpose: the mail address, the two profiles on other platforms and
      // the logo (the new header carries the way home).
      const dropped = (a: HTMLAnchorElement) =>
        a.classList.contains('footer-logo') || /^mailto:/.test(a.getAttribute('href') ?? '')
        || a.closest('.footer-social') !== null;
      const collect = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLAnchorElement>('a'))
        .filter(a => !dropped(a)).map(a => a.getAttribute('href') as string);

      const before = collect(host(oldFixture));
      const after = collect(host(newFixture));
      expect(before.length).toBeGreaterThanOrEqual(7);
      expect(after.filter(h => !before.includes(h))).toEqual([]);
      expect(before.filter(h => !after.includes(h))).toEqual([]);
    });
  });
});
