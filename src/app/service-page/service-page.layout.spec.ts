import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ServicePage } from './service-page';
import { LangService } from '../services/lang.service';
import { host } from '../../testing/fixture';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/**
 * The service pages share the look of the other sub-pages. What a DOM test of the
 * content cannot see (compiled rules, the shape of the markup) is pinned here; the
 * measuring in a real browser is scripts/layout-check.mjs.
 */
describe('service page look', () => {
  const css = compiledCss('src/app/service-page/service-page.scss');

  const mount = (slug: string): HTMLElement => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { slug } } } }],
    });
    TestBed.inject(LangService).applyRoute('de', slug as never);
    const fixture = TestBed.createComponent(ServicePage);
    fixture.detectChanges();
    return host(fixture);
  };

  beforeEach(() => TestBed.resetTestingModule());

  describe('headline', () => {
    it('never breaks a word by itself', () => {
      expect(css).toMatch(/\.sv-title\{[^}]*hyphens:manual/);
      expect(css).not.toContain('hyphens:auto');
      expect(css).not.toMatch(/\.sv-title\{[^}]*overflow-wrap:(break-word|anywhere)/);
    });

    it('is smaller on phones, where "Modernisierung" would not fit a 320px window', () => {
      const phone = splitMedia(css, 'max-width: 699px').inside;
      expect(phone).toMatch(/\.sv-title\{font-size:clamp\(32px,10vw,40px\)\}/);
    });

    it('has the one headline of the shared page head', () => {
      const el = mount('website-optimierung');
      expect(el.querySelectorAll('h1')).toHaveLength(1);
      expect(el.querySelector('h1')?.classList.contains('sp-head__title')).toBe(true);
    });
  });

  it('lets the long label of the closing button take two lines instead of running out of it', () => {
    expect(css).toMatch(/\.service-cta \.sx-btn\{[^}]*white-space:normal/);
  });

  describe('table', () => {
    it('stacks into labelled rows below the small breakpoint instead of scrolling sideways', () => {
      const phone = splitMedia(css, 'max-width: 699px').inside;
      expect(phone).toMatch(/\.sv-table thead\{display:none\}/);
      expect(phone).toMatch(/\.sv-table td::before[^{]*\{[^}]*content:attr\(data-label\)/);
      expect(css).not.toContain('overflow-x');
    });
  });

  describe('markup', () => {
    it('gives the buttons the classes of the new building blocks', () => {
      const el = mount('sorglos-paket');
      const button = el.querySelector('.service-cta a');
      expect(button?.classList.contains('sx-btn')).toBe(true);
      expect(button?.classList.contains('sx-btn--solid')).toBe(true);
      expect(el.querySelector('.btn-primary, .btn-compact')).toBeNull();
    });

    it('sets the way back like an eyebrow and hides its arrow from screen readers', () => {
      const el = mount('web-app-entwicklung');
      const back = el.querySelector('a.sv-back');
      expect(back?.classList.contains('sx-eyebrow')).toBe(true);
      expect(back?.querySelector('[aria-hidden="true"]')?.textContent).toBe('←');
      expect(back?.textContent?.replace(/\s+/g, ' ').trim()).toBe('← Alle Leistungen');
    });

    it('draws the arrow of a list point as decoration only', () => {
      const el = mount('website-erstellen-lassen');
      const ticks = Array.from(el.querySelectorAll('.included-list .tick'));
      expect(ticks.length).toBeGreaterThan(0);
      expect(ticks.every(tick => tick.getAttribute('aria-hidden') === 'true')).toBe(true);
    });

    it('names every section by its heading and keeps the heading levels in order', () => {
      const el = mount('website-fuer-handwerker');
      for (const section of Array.from(el.querySelectorAll('section[aria-labelledby]'))) {
        const heading = el.querySelector(`#${section.getAttribute('aria-labelledby')}`);
        expect(heading, section.className).not.toBeNull();
      }
      const levels = Array.from(el.querySelectorAll('h1,h2,h3')).map(h => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    });

    it('sets each question as a heading inside its summary', () => {
      const el = mount('website-fuer-handwerker');
      const summaries = Array.from(el.querySelectorAll('.service-faq summary'));
      expect(summaries.length).toBeGreaterThan(0);
      expect(summaries.every(summary => summary.querySelector('h3') !== null)).toBe(true);
    });
  });

  it('writes no page rule that the shared parts already own', () => {
    expect(css).not.toMatch(/\.service-page|\.btn-primary|\.eyebrow\{/);
    expect(css).toMatch(/\.sp-head\{[^}]*padding:calc\(var\(--sx-hdr\)/);
  });
});
