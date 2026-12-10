import { describe, it, expect, afterEach } from 'vitest';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ServicePage } from '../service-page/service-page';
import { BlogArticlePage } from '../blog/blog-article';
import { blogArticles } from '../blog/blog-data';
import { NotFound } from '../not-found/not-found';
import { LangService } from '../services/lang.service';
import { PageKey, urlPathFor } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';

/**
 * The older pages still link to the home page with the jump targets of the former
 * one, #offers and #contact. Both live on the new home page (home.spec.ts pins that
 * each is there exactly once). These pin the other half: every such link names the
 * home page of its own language and one of those two targets.
 */
const JUMP_TARGETS = ['offers', 'contact'];

function render(component: Type<unknown>, lang: Lang, pageKey: PageKey, data: Record<string, string>) {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data } } }],
  });
  TestBed.inject(LangService).applyRoute(lang, pageKey, data['articleId']);
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return host(fixture);
}

/** Every link on the page that carries a fragment, as [path, fragment]. */
const jumpLinks = (el: HTMLElement) =>
  Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href*="#"]'))
    .map(a => (a.getAttribute('href') ?? '').split('#') as [string, string]);

const homeOf = (lang: Lang) => '/' + (urlPathFor('home', lang) ?? '');

afterEach(() => {
  document.getElementById('page-jsonld')?.remove();
  document.head.querySelectorAll('link[rel="alternate"][hreflang], meta').forEach(el => el.remove());
});

describe('links from older pages to the home page', () => {
  it.each(['de', 'en'] as const)('a service page links to offers and contact on the %s home page', lang => {
    const links = jumpLinks(render(ServicePage, lang, 'website-erstellen-lassen', { slug: 'website-erstellen-lassen' }));
    expect(links).toContainEqual([homeOf(lang), 'offers']);
    expect(links).toContainEqual([homeOf(lang), 'contact']);
    for (const [path, fragment] of links) {
      expect(path).toBe(homeOf(lang));
      expect(JUMP_TARGETS).toContain(fragment);
    }
  });

  it.each(['de', 'en'] as const)('the 404 page links to contact on the %s home page', lang => {
    const links = jumpLinks(render(NotFound, lang, 'notFound', {}));
    expect(links).toEqual([[homeOf(lang), 'contact']]);
  });

  it('a guide article links to contact on the German home page', () => {
    const links = jumpLinks(render(BlogArticlePage, 'de', 'blog', { articleId: blogArticles[0].id }));
    expect(links).toContainEqual(['/', 'contact']);
    for (const [path, fragment] of links) {
      expect(path).toBe('/');
      expect(JUMP_TARGETS).toContain(fragment);
    }
  });

  it('names the two home pages the way the routes serve them', () => {
    expect(homeOf('de')).toBe('/');
    expect(homeOf('en')).toBe('/en');
  });
});
