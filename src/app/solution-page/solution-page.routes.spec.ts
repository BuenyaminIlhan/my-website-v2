import { describe, it, expect } from 'vitest';
import { Route } from '@angular/router';
import { SOLUTION_TEXTS, SolutionPage } from './solution-page';
import { routes } from '../app.routes';
import { ENQUIRY_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, PageKey, isNoindex, pagePathFor, urlPathsFor } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import routesJson from '../i18n/routes.json';
import { SOLUTION_PAGE_CASES, SOLUTION_PAGE_ROWS } from '../../testing/solution-pages';

const tree = (lang: Lang): Route[] =>
  lang === 'de' ? routes.filter(r => r.path !== 'en') : routes.find(r => r.path === 'en')?.children ?? [];

const loads = (route: Route | undefined): Promise<unknown> => (route?.loadComponent as () => Promise<unknown>)();

describe('solution page routes', () => {
  it.each(SOLUTION_PAGE_ROWS)('serves %s in %s at its own slug, guarded and lazy, with the page key', async (key, lang, page) => {
    const route = tree(lang).find(r => r.path === page.slugs[lang]);
    expect(route?.data).toEqual({ lang, pageKey: key });
    expect(route?.canActivate?.length).toBe(1);
    expect(route?.component).toBeUndefined();
    expect(await loads(route)).toBe(SolutionPage);
  });

  it.each(SOLUTION_PAGE_ROWS)('registers the texts of %s in %s with the template', (key, lang, page) => {
    expect(SOLUTION_TEXTS[key]?.[lang]).toBe(page.texts[lang]);
  });

  it('has texts in both languages for every page the template is routed to, and a case in these specs', async () => {
    const routed: PageKey[] = [];
    for (const lang of ['de', 'en'] as const) {
      for (const route of tree(lang)) {
        if (!route.loadComponent || (await loads(route)) !== SolutionPage) continue;
        const key = route.data?.['pageKey'] as PageKey;
        expect(SOLUTION_TEXTS[key]?.de).toBeDefined();
        expect(SOLUTION_TEXTS[key]?.en).toBeDefined();
        routed.push(key);
      }
    }
    expect([...new Set(routed)].sort()).toEqual(SOLUTION_PAGE_CASES.map(c => c.key).sort());
  });

  it('names the keys code links to by constant', () => {
    expect(ENQUIRY_ASSISTANT_KEY).toBe('anfrage-assistent');
    expect(OFFICE_ASSISTANT_KEY).toBe('buero-assistent');
    expect(KNOWLEDGE_ASSISTANT_KEY).toBe('wissens-assistent');
  });
});

describe('solution pages in the sitemap', () => {
  // scripts/generate-sitemap.mjs lists every page of routes.json in every language it
  // has a slug for, except the ones marked noindex. That is the input checked here.
  it.each(SOLUTION_PAGE_CASES.map(c => [c.key, c] as const))('lists %s in German, English and Turkish and keeps it open to search engines', (key, page) => {
    expect((routesJson.pages as Record<string, unknown>)[key]).toEqual(page.slugs);
    expect(isNoindex(key)).toBe(false);
    // Turkish lives at the root of softlyx.tr, without a prefix.
    expect(urlPathsFor(key)).toEqual({ de: page.slugs.de, en: `en/${page.slugs.en}`, tr: page.slugs.tr });
    expect(pagePathFor(key, 'tr')).toBe(`/${page.slugs.tr}`);
    expect(pagePathFor(key, 'de')).toBe(`/${page.slugs.de}`);
    expect(pagePathFor(key, 'en')).toBe(`/en/${page.slugs.en}`);
  });
});
