import { describe, it, expect } from 'vitest';
import {
  DIGITAL_CHECK_KEY, ENQUIRY_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, REFERENCES_PAGE_KEY,
  SOFTWARE_PAGE_KEY, absoluteUrl, isNoindex, pagePathFor, requiredPagePath, slugFor, urlPathFor, urlPathsFor,
  blogArticleUrlPath, blogArticleUrlPaths, blogArticlePagePath, blogArticleRoutePath,
} from './route-map';
import { SUPPORTED_LOCALES } from './translations';
import { SITE_CONFIG } from '../config/site.config';
import routesJson from './routes.json';
import blogRegistry from '../blog/blog-registry.json';

describe('route-map', () => {
  describe('absoluteUrl', () => {
    const BASE = SITE_CONFIG.baseUrl;

    it('builds every address on softlyx.de, the domain the site moved to on 2026-10-16', () => {
      expect(absoluteUrl('')).toBe('https://softlyx.de/');
      expect(absoluteUrl('en')).toBe('https://softlyx.de/en/');
    });

    it('closes a path with exactly one slash and leaves the root a bare root', () => {
      expect(absoluteUrl('')).toBe(`${BASE}/`);
      expect(absoluteUrl('en')).toBe(`${BASE}/en/`);
      expect(absoluteUrl('blog/website-relaunch-5-anzeichen'))
        .toBe(`${BASE}/blog/website-relaunch-5-anzeichen/`);
    });

    it('strips a stray slash on either side rather than doubling it', () => {
      expect(absoluteUrl('/blog')).toBe(`${BASE}/blog/`);
      expect(absoluteUrl('blog/')).toBe(`${BASE}/blog/`);
      expect(absoluteUrl('/')).toBe(`${BASE}/`);
    });
  });

  describe('urlPathFor', () => {
    it('keeps German at the site root without a locale prefix', () => {
      expect(urlPathFor('home', 'de')).toBe('');
      expect(urlPathFor('legal', 'de')).toBe('legal-notice');
    });

    it('prefixes every non-German locale with its language code', () => {
      expect(urlPathFor('home', 'en')).toBe('en');
      expect(urlPathFor('legal', 'en')).toBe('en/legal-notice');
    });

    it('uses the localized slug, not the German one, for service pages', () => {
      expect(urlPathFor('website-erstellen-lassen', 'de')).toBe('website-erstellen-lassen');
      expect(urlPathFor('website-erstellen-lassen', 'en')).toBe('en/website-development');
    });

    it('returns undefined for an unknown page key instead of throwing', () => {
      // Offer slugs reach the footer as plain strings cast to PageKey, so this is reachable.
      expect(slugFor('no-such-page' as never, 'de')).toBeUndefined();
      expect(urlPathFor('no-such-page' as never, 'de')).toBeUndefined();
    });

    it('returns undefined for a page that does not exist in a locale', () => {
      // The blog is only published in German.
      expect(slugFor('blog', 'en')).toBeUndefined();
      expect(urlPathFor('blog', 'en')).toBeUndefined();
    });
  });

  describe('pagePathFor', () => {
    it('builds the in-app path of a page, the home page included', () => {
      expect(pagePathFor('home', 'de')).toBe('/');
      expect(pagePathFor('home', 'en')).toBe('/en');
      expect(pagePathFor('legal', 'en')).toBe('/en/legal-notice');
    });

    it('gives null for a page the locale does not have, never the German home page', () => {
      expect(pagePathFor('blog', 'en')).toBeNull();
      expect(pagePathFor('website-fuer-handwerker', 'en')).toBeNull();
    });

    it('knows the pages code links to by name in every locale', () => {
      const everywhere = [
        SOFTWARE_PAGE_KEY, DIGITAL_CHECK_KEY, ENQUIRY_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY,
        REFERENCES_PAGE_KEY,
      ] as const;
      for (const key of everywhere) {
        for (const lang of SUPPORTED_LOCALES) expect(pagePathFor(key, lang), `${key} in ${lang}`).not.toBeNull();
      }
    });
  });

  describe('references page', () => {
    it('has its own address in each language, built from one key', () => {
      expect(REFERENCES_PAGE_KEY).toBe('referenzen');
      expect(urlPathFor(REFERENCES_PAGE_KEY, 'de')).toBe('referenzen');
      expect(urlPathFor(REFERENCES_PAGE_KEY, 'en')).toBe('en/projects');
      expect(urlPathsFor(REFERENCES_PAGE_KEY)).toEqual({ de: 'referenzen', en: 'en/projects' });
    });
  });

  describe('requiredPagePath', () => {
    it('builds the path of a page the locale has', () => {
      expect(requiredPagePath('home', 'de')).toBe('/');
      expect(requiredPagePath('home', 'en')).toBe('/en');
    });

    it('throws for a page the locale lacks instead of falling back to another page', () => {
      expect(() => requiredPagePath('blog', 'en')).toThrowError(/"blog".*"en"/);
    });
  });

  describe('urlPathsFor', () => {
    it('lists every locale a page exists in — input for canonical + hreflang', () => {
      expect(urlPathsFor('privacy')).toEqual({
        de: 'privacy-policy',
        en: 'en/privacy-policy',
      });
    });

    it('lists exactly the supported locales for a page that exists everywhere', () => {
      expect(Object.keys(urlPathsFor('home'))).toEqual(['de', 'en']);
      expect(SUPPORTED_LOCALES).toEqual(['de', 'en']);
    });

    it('omits locales where the page is missing instead of falling back', () => {
      const paths = urlPathsFor('blog');
      expect(paths).toEqual({ de: 'blog' });
      expect('en' in paths).toBe(false);
    });
  });

  describe('blogArticleRoutePath', () => {
    it('is the article path inside its locale tree, without the locale prefix', () => {
      expect(blogArticleRoutePath('website-kosten-handwerker', 'de'))
        .toBe('blog/was-kostet-eine-website-fuer-handwerker');
    });

    it('is undefined where the article has no version in the locale', () => {
      expect(blogArticleRoutePath('website-kosten-handwerker', 'en')).toBeUndefined();
    });
  });

  describe('blogArticlePagePath', () => {
    it('is the article path with a leading slash', () => {
      expect(blogArticlePagePath('website-kosten-handwerker', 'de'))
        .toBe('/blog/was-kostet-eine-website-fuer-handwerker');
    });

    it('is null, never "/undefined", where the article has no version or does not exist', () => {
      expect(blogArticlePagePath('website-kosten-handwerker', 'en')).toBeNull();
      expect(blogArticlePagePath('does-not-exist', 'de')).toBeNull();
    });
  });

  describe('blogArticleUrlPath', () => {
    it('composes the localized blog base with the localized article slug', () => {
      expect(blogArticleUrlPath('website-kosten-handwerker', 'de'))
        .toBe('blog/was-kostet-eine-website-fuer-handwerker');
      expect(blogArticleUrlPaths('website-kosten-handwerker'))
        .toEqual({ de: 'blog/was-kostet-eine-website-fuer-handwerker' });
    });

    it('returns undefined where the article has no translation', () => {
      expect(blogArticleUrlPath('website-kosten-handwerker', 'en')).toBeUndefined();
    });

    it('returns undefined for an unknown article id', () => {
      expect(blogArticleUrlPath('does-not-exist', 'de')).toBeUndefined();
      expect(blogArticleUrlPaths('does-not-exist')).toEqual({});
    });
  });

  describe('slug tables', () => {
    // Guards against Turkish quietly coming back: a "tr" slug here would be
    // silently ignored by the route tree but would still leak into the sitemap.
    const supported = new Set<string>(SUPPORTED_LOCALES);

    it('routes.json only names supported locales', () => {
      for (const [key, slugs] of Object.entries(routesJson.pages)) {
        const foreign = Object.keys(slugs).filter(l => !supported.has(l));
        expect(foreign, `page "${key}"`).toEqual([]);
      }
    });

    it('every noindex entry names a page that exists, and the home page is open to search engines', () => {
      for (const key of routesJson.noindex as string[]) expect(Object.keys(routesJson.pages)).toContain(key);
      expect(isNoindex('home')).toBe(false);
    });

    it('has no preview page left: the list is empty and the page key is gone', () => {
      expect(routesJson.noindex).toEqual([]);
      expect(Object.keys(routesJson.pages)).not.toContain('vorschau');
    });

    it('blog-registry.json only names supported locales', () => {
      for (const article of blogRegistry.articles) {
        const foreign = Object.keys(article.slugs).filter(l => !supported.has(l));
        expect(foreign, `article "${article.id}"`).toEqual([]);
      }
    });
  });
});
