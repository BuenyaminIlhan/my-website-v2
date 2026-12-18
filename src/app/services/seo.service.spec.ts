import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { SeoService, SeoPageInfo, xDefaultOf } from './seo.service';
import { SITE_CONFIG } from '../config/site.config';

const BASE = SITE_CONFIG.baseUrl;

/** A service page as it exists in both locales. */
const servicePage: SeoPageInfo = {
  title: 'Website erstellen lassen',
  description: 'Individuelle Websites für kleine Unternehmen.',
  lang: 'de',
  paths: { de: 'website-erstellen-lassen', en: 'en/website-development' },
};

/** The same service page in all three languages, Turkish on softlyx.tr. */
const servicePageAll: SeoPageInfo = {
  ...servicePage,
  paths: { ...servicePage.paths, tr: 'web-sitesi-yaptirma' },
};

describe('SeoService', () => {
  let service: SeoService;
  let document: Document;

  const hreflangs = () =>
    [...document.head.querySelectorAll('link[rel="alternate"][hreflang]')].map(el => [
      el.getAttribute('hreflang'),
      el.getAttribute('href'),
    ]);

  const metaContent = (selector: string) =>
    document.head.querySelector<HTMLMetaElement>(selector)?.content;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SeoService);
    document = TestBed.inject(DOCUMENT);
    // The real index.html ships a canonical link; recreate that starting point.
    const canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', `${BASE}/`);
    document.head.appendChild(canonical);
  });

  afterEach(() => {
    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta, #page-jsonld')
      .forEach(el => el.remove());
  });

  describe('noindex', () => {
    it('adds the robots tag for a noindex page and no tag for a normal page', () => {
      service.update(servicePage);
      expect(metaContent('meta[name="robots"]')).toBeUndefined();

      service.update({ ...servicePage, noindex: true });
      expect(metaContent('meta[name="robots"]')).toBe('noindex, nofollow');
    });

    it('removes the tag again when the visitor moves on to a normal page', () => {
      service.update({ ...servicePage, noindex: true });
      service.update({ ...servicePage, noindex: true });
      expect(document.head.querySelectorAll('meta[name="robots"]').length).toBe(1);

      service.update(servicePage);
      expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
    });
  });

  describe('update', () => {
    it('points the canonical URL at the current locale, not the site root', () => {
      service.update({ ...servicePage, lang: 'en' });

      const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      expect(canonical?.href).toBe(`${BASE}/en/website-development/`);
    });

    it('writes the German home page as a bare root URL', () => {
      service.update({ title: 'Home', description: 'd', lang: 'de', paths: { de: '' } });

      expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href)
        .toBe(`${BASE}/`);
    });

    // Every URL on this site; the Turkish alternates on softlyx.tr have their own cases below.
    const ownUrls = () => [
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href,
      metaContent('meta[property="og:url"]'),
      ...hreflangs()
        .filter(([, href]) => href?.startsWith(BASE))
        .map(([, href]) => href),
    ];

    it('emits every URL in the form the server serves: closed by one slash', () => {
      // The server only serves the directory form (/blog -> 301 -> /blog/).
      service.update(servicePage);

      expect(ownUrls()).toHaveLength(5);
      // scheme + host + optional non-empty segments, always closed by exactly one slash
      for (const url of ownUrls()) {
        expect(url ?? '(tag missing)').toMatch(/^https:\/\/[^/]+\/(?:[^/]+\/)*$/);
      }
    });

    it('normalises a stray slash instead of doubling it', () => {
      // urlPathFor yields no slash at either end today, so nothing in the app reaches
      // this. It pins the guarantee absoluteUrl gives, so the next caller can rely on it.
      service.update({ title: 'Blog', description: 'd', lang: 'de', paths: { de: '/blog/' } });

      // canonical, og:url, hreflang="de", x-default — the page exists in German only
      expect(ownUrls()).toHaveLength(4);
      for (const url of ownUrls()) {
        expect(url ?? '(tag missing)').toMatch(/^https:\/\/[^/]+\/(?:[^/]+\/)*$/);
      }
    });

    it('emits one hreflang per locale plus x-default pointing at German', () => {
      service.update(servicePage);

      expect(hreflangs()).toEqual([
        ['de', `${BASE}/website-erstellen-lassen/`],
        ['en', `${BASE}/en/website-development/`],
        ['x-default', `${BASE}/website-erstellen-lassen/`],
      ]);
    });

    it('points the Turkish alternate at softlyx.tr, between the other languages and x-default', () => {
      // Cross-domain hreflang: Turkish lives on its own domain, without a prefix.
      service.update(servicePageAll);

      expect(hreflangs()).toEqual([
        ['de', `${BASE}/website-erstellen-lassen/`],
        ['en', `${BASE}/en/website-development/`],
        ['tr', 'https://softlyx.tr/web-sitesi-yaptirma/'],
        ['x-default', `${BASE}/website-erstellen-lassen/`],
      ]);
    });

    it('drops the Turkish alternate on navigation to a page that has none in Turkish', () => {
      service.update(servicePageAll);
      service.update(servicePage);

      expect(hreflangs().map(([lang]) => lang)).toEqual(['de', 'en', 'x-default']);
    });

    it('lists only the languages of this site as og:locale:alternate, not the one on softlyx.tr', () => {
      service.update(servicePageAll);

      const alternates = [...document.head.querySelectorAll<HTMLMetaElement>('meta[property="og:locale:alternate"]')]
        .map(el => el.content);
      expect(alternates).toEqual(['en_US']);
    });

    it('describes a Turkish page with its own OpenGraph locale and the German card', () => {
      service.update({ title: 'Künye', description: 'd', lang: 'tr', paths: { tr: 'kunye' } });

      expect(metaContent('meta[property="og:locale"]')).toBe('tr_TR');
      expect(metaContent('meta[property="og:image"]')).toBe(`${BASE}/assets/img/og-softlyx.png`);
      // A page that exists in Turkish only: x-default is the page itself, on softlyx.tr.
      expect(hreflangs()).toEqual([
        ['tr', 'https://softlyx.tr/kunye/'],
        ['x-default', 'https://softlyx.tr/kunye/'],
      ]);
    });

    it('omits locales the page does not exist in', () => {
      // The blog has no English translation.
      service.update({
        title: 'Blog', description: 'd', lang: 'de', paths: { de: 'blog' },
      });

      expect(hreflangs().map(([lang]) => lang)).toEqual(['de', 'x-default']);
    });

    it('replaces hreflang links on navigation instead of accumulating them', () => {
      service.update(servicePage);
      service.update({
        title: 'Blog', description: 'd', lang: 'de', paths: { de: 'blog' },
      });

      expect(hreflangs()).toHaveLength(2);
    });

    it('maps the language to an OpenGraph locale and lists the others as alternates', () => {
      service.update({ ...servicePage, lang: 'en' });

      expect(metaContent('meta[property="og:locale"]')).toBe('en_US');
      const alternates = [...document.head.querySelectorAll('meta[property="og:locale:alternate"]')]
        .map(el => el.getAttribute('content'));
      expect(alternates).toEqual(['de_DE']);
    });

    it('does not accumulate og:locale:alternate tags across navigations', () => {
      service.update(servicePage);
      service.update(servicePage);

      expect(document.head.querySelectorAll('meta[property="og:locale:alternate"]')).toHaveLength(1);
    });

    it('mirrors title and description into the OpenGraph and Twitter tags', () => {
      service.update(servicePage);

      expect(TestBed.inject(Title).getTitle()).toBe(servicePage.title);
      expect(metaContent('meta[property="og:title"]')).toBe(servicePage.title);
      expect(metaContent('meta[name="twitter:title"]')).toBe(servicePage.title);
      expect(metaContent('meta[name="description"]')).toBe(servicePage.description);
      expect(metaContent('meta[property="og:description"]')).toBe(servicePage.description);
    });

    it('falls back to the default share image when the page brings none', () => {
      service.update(servicePage);
      // The Softlyx card. og-image.jpg carried the owner's name in large type, which
      // must stay out of what Google and link previews show (user decision 2026-10-14).
      expect(metaContent('meta[property="og:image"]')).toBe(`${BASE}/assets/img/og-softlyx.png`);

      service.update({ ...servicePage, ogImage: `${BASE}/assets/img/custom.jpg` });
      expect(metaContent('meta[property="og:image"]')).toBe(`${BASE}/assets/img/custom.jpg`);
      expect(metaContent('meta[name="twitter:image"]')).toBe(`${BASE}/assets/img/custom.jpg`);
    });
  });

  describe('share image', () => {
    it('shows the card of the page language when the page brings no image', () => {
      service.update({ ...servicePage, lang: 'de' });
      expect(metaContent('meta[property="og:image"]')).toBe(`${BASE}/assets/img/og-softlyx.png`);

      service.update({ ...servicePage, lang: 'en' });
      expect(metaContent('meta[property="og:image"]')).toBe(`${BASE}/assets/img/og-softlyx-en.png`);
      expect(metaContent('meta[name="twitter:image"]')).toBe(`${BASE}/assets/img/og-softlyx-en.png`);
    });

    it.each(['de', 'en'] as const)('describes the card in the language of the page (%s)', lang => {
      service.update({ ...servicePage, lang });
      const alt = metaContent('meta[property="og:image:alt"]');
      expect(alt).toMatch(lang === 'de' ? /Software, die mitdenkt/ : /software that thinks ahead/);
      expect(alt).not.toMatch(/[–—]/);
      expect(metaContent('meta[name="twitter:image:alt"]')).toBe(alt);
    });

    it('does not describe the card under an image of the page itself', () => {
      service.update({ ...servicePage, lang: 'de' });
      service.update({ ...servicePage, lang: 'de', ogImage: `${BASE}/assets/img/custom.jpg` });
      expect(metaContent('meta[property="og:image:alt"]')).toBeUndefined();
      expect(metaContent('meta[name="twitter:image:alt"]')).toBeUndefined();
    });
  });

  describe('setJsonLd', () => {
    it('injects the payload as a parseable ld+json script', () => {
      service.setJsonLd({ '@type': 'BlogPosting', headline: 'Test' });

      const script = document.getElementById('page-jsonld') as HTMLScriptElement;
      expect(script.type).toBe('application/ld+json');
      expect(JSON.parse(script.textContent)).toEqual({ '@type': 'BlogPosting', headline: 'Test' });
    });

    it('cannot be broken out of by a text that closes the script element', () => {
      const graph = { headline: '</script><img src=x onerror=1> & <b>', nested: ['<!--', '>'] };

      service.setJsonLd(graph);

      const script = document.getElementById('page-jsonld') as HTMLScriptElement;
      const text = script.textContent ?? '';
      expect(text).not.toMatch(/[<>&]/);
      expect(JSON.parse(text)).toEqual(graph);
      expect(document.head.querySelector('img')).toBeNull();
    });

    it('keeps a single slot — a second call replaces the first', () => {
      service.setJsonLd({ headline: 'First' });
      service.setJsonLd({ headline: 'Second' });

      const scripts = document.head.querySelectorAll('script[type="application/ld+json"]');
      expect(scripts).toHaveLength(1);
      expect(JSON.parse(scripts[0].textContent)).toEqual({ headline: 'Second' });
    });

    it('clearJsonLd removes the script and is safe to call twice', () => {
      service.setJsonLd({ headline: 'First' });

      service.clearJsonLd();
      service.clearJsonLd();

      expect(document.getElementById('page-jsonld')).toBeNull();
    });
  });
});

describe('xDefaultOf', () => {
  it('names the German page where there is one, whatever the current language', () => {
    expect(xDefaultOf({ de: 'kontakt', tr: 'iletisim' }, 'tr')).toEqual({ lang: 'de', path: 'kontakt' });
  });

  it('names the page itself where there is no German one', () => {
    expect(xDefaultOf({ tr: 'manisa-web-tasarim' }, 'tr')).toEqual({ lang: 'tr', path: 'manisa-web-tasarim' });
  });

  it('names nothing where the page has no address in its own language either', () => {
    expect(xDefaultOf({ en: 'x' }, 'tr')).toBeNull();
  });
});
