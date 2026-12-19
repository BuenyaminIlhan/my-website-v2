import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home, HOME_V2 } from './home';
import { LangService } from '../services/lang.service';
import { OFFER_PRODUCTS, formatPriceLine, priceLinesFor } from '../config/offer';
import { offerTextFor } from '../config/offer-text';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { said } from '../../testing/solution-pages';

describe('Home with the new positioning', () => {
  const render = (lang: Lang, v2: boolean): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: HOME_V2, useValue: v2 }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    return host(fixture);
  };

  const order = (el: HTMLElement) => Array.from(el.children).map(child => child.tagName.toLowerCase());

  beforeEach(() => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"], meta').forEach(el => el.remove());
    document.getElementById('page-jsonld')?.remove();
  });

  it('shows the sections in the order of the concept while the switch is on', () => {
    const tags = order(render('de', true)).filter(tag => tag.startsWith('app-home-'));
    expect(tags).toEqual([
      'app-home-hero-v2', 'app-home-references-strip', 'app-home-desk-switch', 'app-home-product-tiles', 'app-home-layers',
      'app-home-case-teaser', 'app-home-savings-calc', 'app-home-first-steps', 'app-home-about', 'app-home-questions',
      'app-home-contact',
    ]);
  });

  it('keeps today\'s home page while the switch is off, and on the English page', () => {
    const today = order(render('de', false));
    expect(today).toContain('app-home-hero');
    expect(today).not.toContain('app-home-hero-v2');
    TestBed.resetTestingModule();
    const en = order(render('en', true));
    expect(en).toContain('app-home-hero');
    expect(en).not.toContain('app-home-product-tiles');
  });

  describe.each(['de', 'tr'] as const)('in %s', lang => {
    let el: HTMLElement;
    const offer = offerTextFor(lang);
    beforeEach(() => { el = render(lang, true); });

    it('has one h1 with the positioning and the one-sentence lead', () => {
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(said(el.querySelector('h1'))).toBe(offer.head.title);
      expect(said(el)).toContain(offer.positioning.oneSentence);
    });

    it('links three everyday situations to products of this site and the button to the digital check', () => {
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.situation'));
      expect(links.map(link => said(link))).toEqual(offer.head.situations.map(s => s.label));
      const hrefs = links.map(link => link.getAttribute('href'));
      for (const href of hrefs) expect(href, 'every situation leads to a page').toMatch(/^\/[a-z-]+$/);
      expect(new Set(hrefs).size).toBe(3);
      const check = el.querySelector<HTMLAnchorElement>('.hero__cta .sx-btn--solid');
      expect(said(check)).toBe(offer.ui.checkButton);
      expect(check?.getAttribute('href')).toBe(lang === 'de' ? '/digital-check' : '/dijital-check-up');
    });

    it('shows a tile for each product after the digital check, with the price from offer.ts on softlyx.de only', () => {
      const tiles = Array.from(el.querySelectorAll('.tile'));
      const expected = OFFER_PRODUCTS.filter(p => p.sites.includes(lang) && p.id !== 'digital-check');
      expect(tiles).toHaveLength(expected.length);
      expected.forEach((product, i) => {
        expect(said(tiles[i])).toContain(offer.products[product.id].name);
        const lines = priceLinesFor(product, lang).map(line => formatPriceLine(line, offer.ui).replace(/\s+/g, ' '));
        if (lang === 'de') for (const line of lines) expect(said(tiles[i].querySelector('[data-price]'))).toContain(line);
        else expect(tiles[i].querySelector('[data-price]')).toBeNull();
      });
    });

    it('draws four layers and links the case study', () => {
      expect(el.querySelectorAll('.layers__list li')).toHaveLength(4);
      expect(el.querySelector('svg[role="img"]')?.getAttribute('aria-label')).toBe(offer.layers.graphicLabel);
      const href = el.querySelector<HTMLAnchorElement>('app-home-case-teaser a')?.getAttribute('href');
      expect(href).toBe(lang === 'de' ? '/referenzen/hausvio' : '/referanslar/hausvio');
    });
  });

  it('shows no Euro sign anywhere on the Turkish home page', () => {
    expect(said(render('tr', true))).not.toMatch(/€|\bEUR\b|\beuro/i);
  });
});
