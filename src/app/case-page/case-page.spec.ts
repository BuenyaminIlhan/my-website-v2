import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CasePage } from './case-page';
import { LangService } from '../services/lang.service';
import { caseHausvioDe } from '../i18n/sections/case-hausvio.de';
import { caseHausvioTr } from '../i18n/sections/case-hausvio.tr';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { said } from '../../testing/solution-pages';

describe('CasePage hausvio', () => {
  const render = (lang: Lang): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, 'referenz-hausvio');
    const fixture = TestBed.createComponent(CasePage);
    fixture.detectChanges();
    return host(fixture);
  };

  beforeEach(() => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  });
  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta[name="description"]').forEach(el => el.remove());
    document.getElementById('page-jsonld')?.remove();
  });

  describe.each([['de', caseHausvioDe], ['tr', caseHausvioTr]] as const)('in %s', (lang, text) => {
    it('shows the story, the eight functions, the proven figure and the link to hausvio', () => {
      const el = render(lang);
      expect(el.querySelectorAll('h1')).toHaveLength(1);
      expect(said(el.querySelector('h1'))).toBe(text.h1);
      expect(el.querySelectorAll('#loesung li')).toHaveLength(8);
      const shown = said(el);
      for (const piece of [text.start.body, text.tech.body, text.facts.items[0].value]) expect(shown).toContain(piece);
      expect(el.querySelector('a[target="_blank"]')?.getAttribute('href')).toBe('https://hausvio.de/');
    });

    it('writes title and description, and structured data without any rating', () => {
      render(lang);
      expect(document.title).toBe(text.metaTitle);
      expect(text.metaTitle.length).toBeLessThanOrEqual(60);
      expect(text.metaDescription.length).toBeLessThanOrEqual(155);
      const ld = document.getElementById('page-jsonld')?.textContent ?? '';
      expect(ld).not.toMatch(/AggregateRating|"Review"|ratingValue/);
    });

    it('labels every section by its own heading', () => {
      const el = render(lang);
      for (const section of Array.from(el.querySelectorAll('section'))) {
        const heading = el.querySelector(`[id="${section.getAttribute('aria-labelledby')}"]`);
        expect(heading?.matches('h1, h2')).toBe(true);
      }
    });
  });

  it('makes no offer on softlyx.tr: no price, no euro', () => {
    expect(said(render('tr'))).not.toMatch(/€|\bEUR\b|\beuro/i);
  });
});
