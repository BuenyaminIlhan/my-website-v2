import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteFooter } from './site-footer';
import { LangService } from '../../services/lang.service';
import { Lang } from '../../i18n/translations';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { shellTr } from '../../i18n/sections/shell.tr';
import { countrySiteOf } from '../../config/sites';
import { host } from '../../../testing/fixture';
import { namesOwner } from '../../../testing/owner-name';
import { compiledCss } from '../../../testing/compiled-css';
import { MOTION_ATTRIBUTE, MotionPause } from '../../motion/motion-pause';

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

  afterEach(() => document.documentElement.removeAttribute(MOTION_ATTRIBUTE));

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
      expect(link.getAttribute('href')).toBe('https://softlyx.tr/');
      expect(link.getAttribute('rel')).toContain('noopener');
      expect(link.getAttribute('hreflang')).toBe('tr');
      expect(link.getAttribute('lang')).toBe('tr');
      expect(link.textContent?.trim()).toBe(texts.footer.turkishSite);
    });
  });

  describe.each([
    ['de', shellDe],
    ['en', shellEn],
  ] as const)('motion switch in %s', (lang, texts) => {
    const button = () => el().querySelector<HTMLButtonElement>('button.motion-btn') as HTMLButtonElement;
    const press = () => {
      button().click();
      fixture.detectChanges();
    };

    beforeEach(() => create(lang));

    it('is a real button named by its visible text', () => {
      expect(button()).not.toBeNull();
      expect(button().getAttribute('type')).toBe('button');
      expect(button().textContent?.trim()).toBe(texts.footer.pauseMotion);
      expect(button().hasAttribute('aria-label')).toBe(false);
    });

    it('pauses motion for the whole site and says what a second press does', () => {
      press();
      expect(TestBed.inject(MotionPause).paused()).toBe(true);
      expect(document.documentElement.getAttribute(MOTION_ATTRIBUTE)).toBe('paused');
      expect(button().textContent?.trim()).toBe(texts.footer.resumeMotion);
      press();
      expect(TestBed.inject(MotionPause).paused()).toBe(false);
      expect(document.documentElement.hasAttribute(MOTION_ATTRIBUTE)).toBe(false);
      expect(button().textContent?.trim()).toBe(texts.footer.pauseMotion);
    });

    it('uses the changing label alone, without aria-pressed', () => {
      expect(button().hasAttribute('aria-pressed')).toBe(false);
      press();
      expect(button().hasAttribute('aria-pressed')).toBe(false);
    });

    it('shows the paused state when the switch was set on another page', () => {
      fixture.destroy();
      TestBed.inject(MotionPause).toggle();
      create(lang);
      expect(button().textContent?.trim()).toBe(texts.footer.resumeMotion);
    });
  });

  it('words the switch plainly in both languages', () => {
    expect(shellDe.footer.pauseMotion).toBe('Bewegung anhalten');
    expect(shellDe.footer.resumeMotion).toBe('Bewegung fortsetzen');
    expect(shellEn.footer.pauseMotion).toBe('Pause motion');
    expect(shellEn.footer.resumeMotion).toBe('Resume motion');
  });

  describe('motion switch styles', () => {
    const css = compiledCss('src/app/shell/site-footer/site-footer.scss');
    const rule = (selector: string) => {
      const start = css.indexOf(`${selector}{`);
      return start < 0 ? '' : css.slice(start, css.indexOf('}', start));
    };

    it('is at least 24 by 24 px and takes the height of the footer links', () => {
      expect(rule('.motion-btn')).toContain('min-height:44px');
      expect(rule('.motion-btn')).toContain('min-width:44px');
    });

    it('shows the same focus ring as the footer links', () => {
      expect(rule('.motion-btn:focus-visible')).toContain('outline:2px solid var(--sx-amber)');
      expect(rule('.motion-btn:focus-visible')).toContain('outline-offset:3px');
    });

    it('takes its colours from the --sx tokens', () => {
      const colours = [...rule('.motion-btn').matchAll(/(?:color|border|background)[\w-]*:([^;]+)/g)].map(m => m[1]);
      expect(colours.length).toBeGreaterThan(0);
      // Sass writes `transparent` as rgba(0,0,0,0) when compressing.
      for (const value of colours) expect(value).toMatch(/^(?:var\(--sx-[\w-]+\)|rgba\(0,0,0,0\)|1px solid var\(--sx-[\w-]+\))$/);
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

  it('links the four places of the service area in German, under their own heading', () => {
    create('de');
    const group = el().querySelector('nav[aria-labelledby="ftr-area"]');
    expect(group?.querySelector('#ftr-area')?.textContent?.trim()).toBe('Einsatzgebiet');
    expect(Array.from(group?.querySelectorAll('a') ?? []).map(a => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
      ['Siegburg', '/software-handwerk-siegburg'],
      ['Bonn', '/software-handwerk-bonn'],
      ['Köln', '/software-handwerk-koeln'],
      ['Sankt Augustin', '/software-handwerk-sankt-augustin'],
    ]);
  });

  it('has no service area group in English, where the pages do not exist', () => {
    create('en');
    expect(el().querySelector('#ftr-area')).toBeNull();
    expect(hrefs().some(h => h?.includes('software-handwerk'))).toBe(false);
  });

  it('has no guide and no tradespeople link in English', () => {
    create('en');
    expect(hrefs()).not.toContain('/en/blog');
    expect(hrefs()).not.toContain('/blog');
    expect(hrefs().some(h => h?.includes('handwerker'))).toBe(false);
    expect(hrefs()).toEqual(expect.arrayContaining(['/en/legal-notice', '/en/privacy-policy']));
  });

  it('drops the country link when no other site is configured', () => {
    create('de');
    fixture.componentInstance.countrySite.set(null);
    fixture.detectChanges();
    expect(el().querySelector('a.site-switch')).toBeNull();
    expect(el().textContent).not.toContain('Türkçe');
  });

  describe('on softlyx.tr', () => {
    beforeEach(() => {
      create('tr');
      fixture.componentInstance.countrySite.set(countrySiteOf('tr'));
      fixture.detectChanges();
    });

    it('links the German site as "Deutsch" and marks that language', () => {
      const link = el().querySelector<HTMLAnchorElement>('a.site-switch') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe('https://softlyx.de/');
      expect(link.getAttribute('hreflang')).toBe('de');
      expect(link.getAttribute('lang')).toBe('de');
      expect(link.textContent?.trim()).toBe(shellTr.footer.turkishSite);
      expect(shellTr.footer.turkishSite).toBe('Deutsch');
    });

    it('links the seven Turkish city pages under their own heading, and none of the German ones', () => {
      const group = el().querySelector('nav[aria-labelledby="ftr-area"]');
      expect(group?.querySelector('#ftr-area')?.textContent?.trim()).toBe(shellTr.footer.areaGroup);
      expect(Array.from(group?.querySelectorAll('a') ?? []).map(a => [a.textContent?.trim(), a.getAttribute('href')])).toEqual([
        ['Manisa', '/manisa-web-tasarim'],
        ['İzmir', '/izmir-web-tasarim'],
        ['Denizli', '/denizli-yazilim-firmasi'],
        ['Uşak', '/usak-yazilim-firmasi'],
        ['Afyonkarahisar', '/afyon-yazilim-firmasi'],
        ['Bursa', '/bursa-yazilim-firmasi'],
        ['Balıkesir', '/balikesir-yazilim-firmasi'],
      ]);
      expect(hrefs().some(h => h?.includes('software-handwerk'))).toBe(false);
    });

    it('links the Turkish legal pages and services, without guide and tradespeople page', () => {
      expect(hrefs()).toEqual(expect.arrayContaining(['/kunye', '/gizlilik-politikasi', '/web-sitesi-yaptirma', '/referanslar']));
      expect(hrefs()).not.toContain('/blog');
      expect(hrefs().some(h => h?.includes('handwerker'))).toBe(false);
    });
  });
});
