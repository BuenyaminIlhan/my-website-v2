import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { articleById, articleContent, articlesFor, blogArticles } from './blog-data';
import { BlogIndex } from './blog-index';
import { BlogArticlePage } from './blog-article';
import { LangService } from '../services/lang.service';
import { blogArticleUrlPath } from '../i18n/route-map';
import { text } from '../../testing/fixture';
import { SITE_CONFIG } from '../config/site.config';
import { defaultOgImage } from '../services/seo.service';
import { namesOwner } from '../../testing/owner-name';

describe('blog data', () => {
  it('lists only articles that exist in the locale, newest first', () => {
    const de = articlesFor('de');

    expect(de.length).toBeGreaterThan(0);
    expect(de.every(a => a.locales.de !== undefined && a.slugs.de !== undefined)).toBe(true);
    expect([...de].sort((a, b) => b.dateIso.localeCompare(a.dateIso))).toEqual(de);
  });

  it('has no articles in English', () => {
    expect(articlesFor('en')).toEqual([]);
  });

  it('looks an article up by id', () => {
    const first = blogArticles[0];
    expect(articleById(first.id)).toBe(first);
  });

  it('throws on an id the registry does not know', () => {
    expect(() => articleById('does-not-exist')).toThrowError(/does-not-exist/);
  });

  it('returns the localized content of an article', () => {
    const article = articlesFor('de')[0];
    expect(articleContent(article, 'de')).toBe(article.locales.de);
  });

  it('throws when an article has no content for the locale', () => {
    const article = articlesFor('de')[0];
    expect(() => articleContent(article, 'en')).toThrowError(/en/);
  });
});

describe('BlogIndex', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute('de', 'blog');
  });

  it('renders one teaser per article of the active locale', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();

    const articles = fixture.componentInstance.articles();
    expect(articles).toHaveLength(articlesFor('de').length);
    expect(text(fixture)).toContain(articles[0].content.title);
  });

  it('links every teaser to its article through the route map', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();

    const hrefs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('a.bl-card'))
      .map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(articlesFor('de').map(a => '/' + blogArticleUrlPath(a.id, 'de')));
  });

  it('names every card link by its title alone, with an id that is unique per card', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const cards = Array.from(root.querySelectorAll('a.bl-card'));
    const articles = fixture.componentInstance.articles();
    expect(cards).toHaveLength(articles.length);
    const ids = cards.map(card => card.getAttribute('aria-labelledby'));
    expect(new Set(ids).size).toBe(cards.length);
    cards.forEach((card, i) => {
      const label = root.querySelector(`#${ids[i]}`);
      expect(label?.tagName).toBe('H2');
      expect(card.contains(label)).toBe(true);
      expect(label?.textContent?.trim()).toBe(articles[i].content.title);
    });
  });

  it('names every region once: the list does not reuse the heading that already names the head', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const names = Array.from(root.querySelectorAll('[aria-labelledby], [aria-label]')).map(region => {
      const ids = region.getAttribute('aria-labelledby');
      return ids
        ? ids.split(' ').map(id => root.querySelector(`#${id}`)?.textContent?.trim() ?? '').join(' ')
        : region.getAttribute('aria-label');
    });
    expect(names.length).toBeGreaterThan(0);
    expect(new Set(names).size).toBe(names.length);
  });

  it('gives an article without a version in the language no address, never "null/…"', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    TestBed.inject(LangService).applyRoute('en', 'home');

    expect(fixture.componentInstance.articlePath(articlesFor('de')[0].id)).toBeNull();
  });

  it('drops the list when the locale has no articles', () => {
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();

    TestBed.inject(LangService).applyRoute('en', 'home');
    fixture.detectChanges();

    expect(fixture.componentInstance.articles()).toEqual([]);
  });
});

describe('BlogArticlePage', () => {
  const article = blogArticles[0];

  const mount = (id = article.id) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { articleId: id } } } },
      ],
    });
    TestBed.inject(LangService).applyRoute('de', 'blog', id);
    // The real index.html ships a canonical link; SeoService only updates an existing
    // one, and the JSON-LD test below compares the graph against it.
    const canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);

    const fixture = TestBed.createComponent(BlogArticlePage);
    fixture.detectChanges();
    return fixture;
  };

  afterEach(() => {
    document.getElementById('page-jsonld')?.remove();
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]')
      .forEach(el => el.remove());
  });

  it('renders the article the route points at', () => {
    const fixture = mount();

    expect(fixture.componentInstance.article).toBe(article.locales.de);
    expect(text(fixture)).toContain(article.locales.de?.title);
  });

  it('publishes BlogPosting JSON-LD and removes it again on destroy', () => {
    const fixture = mount();

    const script = document.getElementById('page-jsonld');
    expect(script).not.toBeNull();
    const payload = JSON.parse(script?.textContent ?? '{}') as Record<string, unknown>;
    expect(payload['@type']).toBe('BlogPosting');
    expect(payload['datePublished']).toBe(article.dateIso);
    // The graph has to name the same address as the canonical link on the page —
    // it built its own URL once and stayed a slash behind (cold review 2026-09-10).
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    expect(payload['url']).toBe(canonical);
    expect(payload['mainEntityOfPage']).toBe(canonical);

    fixture.destroy();
    expect(document.getElementById('page-jsonld')).toBeNull();
  });

  it('names the business as author inside the article, not only by reference to the home page', () => {
    // The full business node exists only in the home page graph, so a bare @id would
    // leave the article without an author name. The owner's personal name stays out
    // of what Google shows (user decision 2026-10-14).
    mount();

    const payload = JSON.parse(document.getElementById('page-jsonld')?.textContent ?? '{}') as
      Record<string, Record<string, string> | string>;
    const author = payload['author'] as Record<string, string>;
    expect(author['@type']).toBe('ProfessionalService');
    expect(author['name']).toBe('Softlyx');
    expect(author['@id']).toBe(SITE_CONFIG.baseUrl + '/#service');
    expect(author['logo']).toBe(SITE_CONFIG.baseUrl + '/brand/avatar-square-dark.svg');
    expect(namesOwner(JSON.stringify(payload))).toBe(false);
    expect(payload['publisher']).toEqual(author);
    expect(payload['image']).toBe(defaultOgImage('de'));
    expect(payload['dateModified']).toBe(article.dateIso);
  });

  it('points the craftsmen cost article to the craftsmen page, and only that article', () => {
    const links = (id: string) => {
      TestBed.resetTestingModule();
      const fixture = mount(id);
      const hrefs = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll<HTMLAnchorElement>('.related-link a'))
        .map(a => a.getAttribute('href'));
      fixture.destroy();
      return hrefs;
    };
    expect(links('website-kosten-handwerker')).toEqual(['/website-fuer-handwerker']);
    expect(links('website-relaunch-5-anzeichen')).toEqual([]);
  });
});
