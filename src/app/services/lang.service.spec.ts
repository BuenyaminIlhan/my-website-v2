import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { LangService } from './lang.service';

describe('LangService', () => {
  let service: LangService;
  let document: Document;

  beforeEach(() => {
    service = TestBed.inject(LangService);
    document = TestBed.inject(DOCUMENT);
    localStorage.clear();
    // index.html ships a manifest link on every prerendered route.
    const manifest = document.createElement('link');
    manifest.setAttribute('rel', 'manifest');
    manifest.setAttribute('href', 'manifest.json');
    document.head.appendChild(manifest);
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="manifest"]').forEach(el => el.remove());
  });

  const manifestHref = () =>
    document.head.querySelector('link[rel="manifest"]')?.getAttribute('href');

  describe('first render in the browser', () => {
    // The prerendered page already says its language. The header and the footer render
    // before the router has run the guard, so a service that always starts German shows
    // German menu texts on an English page for a moment.
    const startOn = (declared: string | null) => {
      TestBed.resetTestingModule();
      const doc = TestBed.inject(DOCUMENT);
      if (declared === null) doc.documentElement.removeAttribute('lang');
      else doc.documentElement.setAttribute('lang', declared);
      return TestBed.inject(LangService);
    };

    afterEach(() => document.documentElement.setAttribute('lang', 'de'));

    it('starts in the language the page declares', () => {
      expect(startOn('en').current()).toBe('en');
      expect(startOn('de').current()).toBe('de');
    });

    it('starts German when the page declares nothing it serves', () => {
      expect(startOn(null).current()).toBe('de');
      expect(startOn('tr').current()).toBe('de');
      expect(startOn('en-GB').current()).toBe('de');
    });
  });

  describe('applyRoute', () => {
    it('takes the language from the route and reflects it on <html lang>', () => {
      service.applyRoute('en', 'home');

      expect(service.current()).toBe('en');
      expect(document.documentElement.getAttribute('lang')).toBe('en');
    });

    it('serves exactly German and English on softlyx.de — Turkish is the build of softlyx.tr', () => {
      expect(service.locales).toEqual(['de', 'en']);
    });

    it('points each locale at its own web app manifest', () => {
      service.applyRoute('en', 'home');
      expect(manifestHref()).toBe('manifest.en.json');

      service.applyRoute('de', 'home');
      expect(manifestHref()).toBe('manifest.json');
    });

    it('serves Turkish with its own texts and manifest when a route asks for it', () => {
      service.applyRoute('tr', 'home');
      expect(service.t().nav.cta).toBe('Proje talebi');
      expect(document.documentElement.getAttribute('lang')).toBe('tr');
      expect(manifestHref()).toBe('manifest.tr.json');
      expect(service.pathIn('tr')).toBe('/');
    });

    it('swaps the translation bundle the rest of the app reads', () => {
      service.applyRoute('de', 'home');
      expect(service.t().nav.cta).toBe('Projekt anfragen');

      service.applyRoute('en', 'home');
      expect(service.t().nav.cta).toBe('Start a project');
    });
  });

  describe('homePath', () => {
    it('is the German home page without a prefix', () => {
      service.applyRoute('de', 'home');

      expect(service.homePath()).toBe('/');
    });

    it('is the home page of the current locale, without a trailing slash after the prefix', () => {
      service.applyRoute('en', 'home');

      expect(service.homePath()).toBe('/en');
    });
  });

  describe('pagePath', () => {
    it('resolves a page key to the localized path of the active locale', () => {
      service.applyRoute('en', 'home');

      expect(service.pagePath('legal')).toBe('/en/legal-notice');
    });

    it('gives no path for a page the locale does not have, never a home page instead', () => {
      service.applyRoute('en', 'home');

      // The blog is German only. A link bound to null renders without an address.
      expect(service.pagePath('blog')).toBeNull();
      service.applyRoute('de', 'home');
      expect(service.pagePath('blog')).toBe('/blog');
    });
  });

  describe('pathIn', () => {
    it('leads to the same page in the target locale', () => {
      service.applyRoute('de', 'website-erstellen-lassen');

      expect(service.pathIn('en')).toBe('/en/website-development');
    });

    it('leaves a blog article for the English home, no article has an English counterpart', () => {
      service.applyRoute('de', 'blog', 'website-kosten-handwerker');

      expect(service.pathIn('en')).toBe('/en');
    });

    it('falls back to the locale home when the page has no counterpart there', () => {
      // The blog does not exist in English, do not 404 the visitor.
      service.applyRoute('de', 'blog');

      expect(service.pathIn('en')).toBe('/en');
    });
  });
});
