import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { ProductPage } from './product-page';
import { LangService } from '../services/lang.service';
import { OFFER_PRODUCTS, formatPriceLine, priceLinesFor } from '../config/offer';
import { offerTextFor } from '../config/offer-text';
import { PageKey } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { said } from '../../testing/solution-pages';

/** The specs are typed without @types/node: the file system comes through getBuiltinModule. */
interface NodeBuiltins {
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
}
const fs = (globalThis as unknown as { process: NodeBuiltins }).process.getBuiltinModule('node:fs');

describe('ProductPage', () => {
  let fixture: ComponentFixture<ProductPage>;

  const render = (lang: Lang, key: PageKey): HTMLElement => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { lang, pageKey: key } } } }],
    });
    TestBed.inject(LangService).applyRoute(lang, key);
    fixture = TestBed.createComponent(ProductPage);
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

  describe.each(['de', 'tr'] as const)('in %s', lang => {
    const site = lang;
    const products = OFFER_PRODUCTS.filter(p => p.sites.includes(site));

    it.each(products.map(p => [p.id, p] as const))('shows every text of %s', (id, product) => {
      const el = render(lang, product.path);
      const t = offerTextFor(lang).products[id];
      const shown = said(el);
      for (const piece of [t.name, t.h1, t.lead, t.problem, t.result, t.duration, t.metric, t.trades, t.ctaText]) {
        expect(shown).toContain(piece);
      }
      for (const step of t.steps) expect(shown).toContain(step.title);
      for (const item of t.faq) expect(shown).toContain(item.q);
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(said(el.querySelector('h1'))).toBe(t.h1);
      expect(el.querySelectorAll('ol li').length).toBe(4);
    });

    it.each(products.map(p => [p.id, p] as const))('takes the price of %s from offer.ts, and none on softlyx.tr', (_id, product) => {
      const el = render(lang, product.path);
      const ui = offerTextFor(lang).ui;
      const lines = priceLinesFor(product, site).map(line => formatPriceLine(line, ui));
      const shown = said(el.querySelector('[data-price]'));
      if (lang === 'tr') {
        expect(el.querySelector('[data-price]')).toBeNull();
        expect(said(el.querySelector('[data-price-request]'))).toContain(offerTextFor('tr').ui.priceOnRequest);
        expect(said(el)).not.toMatch(/€|\bEUR\b|\beuro/i);
      } else {
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) expect(shown).toContain(line.replace(/\s+/g, ' '));
        expect(shown).toContain('Unternehmer (§ 14 BGB)');
        expect(shown).toContain('zzgl. USt.');
      }
    });

    it('writes title, description and the structured data of the product', () => {
      const product = products[1];
      render(lang, product.path);
      const t = offerTextFor(lang).products[product.id];
      expect(document.title).toBe(t.metaTitle);
      expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(t.metaDescription);
      const ld = document.getElementById('page-jsonld')?.textContent ?? '';
      expect(ld).toContain(t.name);
      expect(ld).not.toContain('"offers"');
    });
  });

  it('refuses a page key that is not a product', () => {
    expect(() => render('de', 'blog')).toThrow(/not a product of the offer/);
  });

  it('keeps every amount of money out of the template and the component', () => {
    for (const file of ['product-page.html', 'product-page.ts']) {
      const source = fs.readFileSync(`src/app/product-page/${file}`, 'utf8');
      expect(source, file).not.toMatch(/€|\bEUR\b|\d\s?Euro/);
    }
  });
});
