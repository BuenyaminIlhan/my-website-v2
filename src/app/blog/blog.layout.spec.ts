import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BlogIndex } from './blog-index';
import { BlogArticlePage } from './blog-article';
import { blogArticles } from './blog-data';
import { LangService } from '../services/lang.service';
import { host } from '../../testing/fixture';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/**
 * The Ratgeber shares the look of the other sub-pages. What a DOM test of the content
 * cannot see (compiled rules, the shape of the markup) is pinned here; the measuring in
 * a real browser is scripts/layout-check.mjs.
 */
describe('blog look', () => {
  const css = compiledCss('src/app/blog/blog.scss');
  const withTable = blogArticles.filter(a => a.locales.de?.sections.some(s => s.table))[0];

  const mountIndex = (): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute('de', 'blog');
    const fixture = TestBed.createComponent(BlogIndex);
    fixture.detectChanges();
    return host(fixture);
  };

  const mountArticle = (id: string): HTMLElement => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { articleId: id } } } }],
    });
    TestBed.inject(LangService).applyRoute('de', 'blog', id);
    const fixture = TestBed.createComponent(BlogArticlePage);
    fixture.detectChanges();
    return host(fixture);
  };

  beforeEach(() => TestBed.resetTestingModule());

  describe('headline', () => {
    it('never breaks a word by itself', () => {
      expect(css).toMatch(/\.bl-title\{[^}]*hyphens:manual/);
      expect(css).not.toContain('hyphens:auto');
      expect(css).not.toMatch(/\.bl-title\{[^}]*overflow-wrap:(break-word|anywhere)/);
    });

    it('is smaller on phones', () => {
      const phone = splitMedia(css, 'max-width: 699px').inside;
      expect(phone).toMatch(/\.bl-title\{font-size:clamp\(28px,8\.5vw,36px\)\}/);
    });

    it('has exactly one h1 on the index and on every article', () => {
      expect(mountIndex().querySelectorAll('h1')).toHaveLength(1);
      for (const article of blogArticles) {
        TestBed.resetTestingModule();
        expect(mountArticle(article.id).querySelectorAll('h1')).toHaveLength(1);
      }
    });
  });

  describe('table', () => {
    it('stacks into labelled rows below the small breakpoint and never scrolls the page', () => {
      const phone = splitMedia(css, 'max-width: 699px').inside;
      expect(phone).toMatch(/\.bl-table thead\{display:none\}/);
      expect(phone).toMatch(/\.bl-table td::before[^{]*\{[^}]*content:attr\(data-label\)/);
      expect(css).not.toContain('overflow-x');
      expect(css).not.toContain('min-width:560px');
    });

    it('labels every cell with its column and names each row by its first cell', () => {
      const el = mountArticle(withTable.id);
      const cells = Array.from(el.querySelectorAll('.bl-table tbody th, .bl-table tbody td'));
      expect(cells.length).toBeGreaterThan(0);
      expect(cells.every(cell => (cell.getAttribute('data-label') ?? '') !== '')).toBe(true);
      expect(el.querySelectorAll('.bl-table tbody tr > th[scope="row"]').length)
        .toBe(el.querySelectorAll('.bl-table tbody tr').length);
    });
  });

  describe('markup', () => {
    it('keeps the heading levels in order and names every section by its heading', () => {
      const el = mountArticle(withTable.id);
      for (const section of Array.from(el.querySelectorAll('section[aria-labelledby]'))) {
        expect(el.querySelector(`#${section.getAttribute('aria-labelledby')}`), section.className).not.toBeNull();
      }
      const levels = Array.from(el.querySelectorAll('h1,h2,h3')).map(h => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    });

    it('sets the way back like an eyebrow and the button like the building blocks', () => {
      const el = mountArticle(withTable.id);
      expect(el.querySelector('a.bl-back')?.classList.contains('sx-eyebrow')).toBe(true);
      const button = el.querySelector('.bl-cta a');
      expect(button?.classList.contains('sx-btn')).toBe(true);
      expect(button?.classList.contains('sx-btn--solid')).toBe(true);
    });

    it('carries none of the old classes', () => {
      const old = '.section-padding, .blog-page, .btn-primary, .btn-ghost, .btn-compact, .back-link, .eyebrow, .bracket, .article-card, .article-cta, .table-scroll';
      expect(mountIndex().querySelector(old)).toBeNull();
      TestBed.resetTestingModule();
      expect(mountArticle(withTable.id).querySelector(old)).toBeNull();
    });

    it('draws the arrow of a list point by CSS, so the article text stays its own', () => {
      const el = mountArticle(withTable.id);
      expect(el.querySelector('.bl-points')?.textContent).not.toContain('→');
      expect(css).toMatch(/\.bl-points>li::before\{content:"→"/);
    });
  });

  it('writes no rule that the shared parts already own', () => {
    expect(css).not.toMatch(/\.blog-page|\.btn-primary|\.eyebrow\{/);
    expect(css).toMatch(/\.bl-head\{[^}]*padding:calc\(var\(--sx-hdr\)/);
  });

  it('stays under the 6 kB style budget of a component', () => {
    expect(css.length).toBeLessThan(6 * 1024);
  });
});
