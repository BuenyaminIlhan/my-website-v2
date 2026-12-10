import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteFooter } from './site-footer';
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
    TestBed.inject(LangService).applyRoute(lang, 'home');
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

    it('keeps the word mark and the tagline apart in plain text', () => {
      const line = el().querySelector('.ftr-line')?.textContent ?? '';
      expect(line).toBe(`softlyx_ ${texts.footer.tagline}`);
    });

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

  it.each([
    ['de', shellDe, '/software-und-apps'],
    ['en', shellEn, '/en/software-and-apps'],
  ] as const)('starts the services in %s with the page about software and apps', (lang, texts, path) => {
    create(lang);
    const first = el().querySelector<HTMLAnchorElement>('nav[aria-labelledby="ftr-services"] li a');
    expect(first?.getAttribute('href')).toBe(path);
    expect(first?.textContent?.trim()).toBe(texts.footer.software);
  });

  it.each([
    ['de', shellDe, '/referenzen', ['/referenzen', '/blog']],
    ['en', shellEn, '/en/projects', ['/en/projects']],
  ] as const)('opens the "more" group in %s with the references page', (lang, texts, path, expected) => {
    create(lang);
    const links = Array.from(el().querySelectorAll<HTMLAnchorElement>('nav[aria-labelledby="ftr-more"] li a:not(.site-switch)'));
    expect(links.map(a => a.getAttribute('href'))).toEqual(expected);
    expect(links[0].getAttribute('href')).toBe(path);
    expect(links[0].textContent?.trim()).toBe(texts.footer.references);
  });

  it('names the references page "Referenzen" and "Projects"', () => {
    expect(shellDe.footer.references).toBe('Referenzen');
    expect(shellEn.footer.references).toBe('Projects');
  });

  it('names the overview page apart from the menu entry, which leads to a section of the home page', () => {
    // One name for two targets confused: "Software & Apps" in the header jumps to the
    // home section, the footer entry opens the page about software and apps.
    expect(shellDe.footer.software).not.toBe(shellDe.header.software);
    expect(shellEn.footer.software).not.toBe(shellEn.header.software);
    expect(shellDe.footer.software).toBe('Software und Apps im Überblick');
    expect(shellEn.footer.software).toBe('Software and apps at a glance');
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
});
