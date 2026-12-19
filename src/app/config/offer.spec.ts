import { describe, expect, it } from 'vitest';
import { OFFER_PRODUCTS, OFFER_PRODUCT_IDS, formatPriceLine, offerProduct, priceLinesFor, productsOf } from './offer';
import { offerTextFor } from './offer-text';
import { SITE_CONFIG } from './site.config';
import routesJson from '../i18n/routes.json';
import type { OfferProductText } from '../i18n/sections/offer.types';

const PRODUCT_FIELDS = [
  'name', 'problem', 'result', 'trades', 'duration', 'metric', 'priceNote',
  'metaTitle', 'metaDescription', 'h1', 'lead', 'ctaText',
] as const satisfies readonly (keyof OfferProductText)[];

describe('offer: the five products', () => {
  it('has exactly the five products, each with its own id and path', () => {
    expect(OFFER_PRODUCTS.map(p => p.id)).toEqual([...OFFER_PRODUCT_IDS]);
    expect(OFFER_PRODUCTS).toHaveLength(5);
    expect(new Set(OFFER_PRODUCTS.map(p => p.id)).size).toBe(5);
    expect(new Set(OFFER_PRODUCTS.map(p => p.path)).size).toBe(5);
  });

  it('gives every product a page key that routes.json knows', () => {
    for (const p of OFFER_PRODUCTS) expect(Object.keys(routesJson.pages), p.id).toContain(p.path);
  });

  it('prices the German site exactly as decided on 2026-12-19 (net, in cent)', () => {
    const de = Object.fromEntries(OFFER_PRODUCTS.map(p => [p.id, p.prices.de]));
    expect(de).toEqual({
      'digital-check': [{ cents: 19000, unit: 'once', from: false, role: 'main' }],
      'anfrage-assistent': [
        { cents: 190000, unit: 'once', from: true, role: 'main' },
        { cents: 4900, unit: 'month', from: true, role: 'running' },
      ],
      'auftrag-ohne-zettel': [
        { cents: 390000, unit: 'once', from: true, role: 'main' },
        { cents: 4900, unit: 'month', from: true, role: 'running' },
      ],
      'angebot-aus-sprachnotiz': [{ cents: 290000, unit: 'once', from: true, role: 'main' }],
      'betrieb-und-sichtbarkeit': [
        { cents: 7900, unit: 'month', from: true, role: 'main' },
        { cents: 149000, unit: 'once', from: true, role: 'website' },
      ],
    });
  });

  it('shows no price on the Turkish site: every Turkish price is null', () => {
    for (const p of OFFER_PRODUCTS) {
      expect(p.prices.tr, p.id).toBeNull();
      expect(priceLinesFor(p, 'tr'), p.id).toEqual([]);
    }
  });

  it('offers the Turkish site the products 1, 2, 3 and 5, not the voice quote', () => {
    expect(productsOf('tr').map(p => p.id)).toEqual([
      'digital-check', 'anfrage-assistent', 'auftrag-ohne-zettel', 'betrieb-und-sichtbarkeit',
    ]);
    expect(productsOf('de')).toHaveLength(5);
  });

  it('writes a price as words from the texts of the language', () => {
    const ui = offerTextFor('de').ui;
    const nbsp = '\u00a0';
    expect(formatPriceLine(priceLinesFor(offerProduct('digital-check'), 'de')[0], ui)).toBe(`190${nbsp}€ einmalig`);
    expect(formatPriceLine(priceLinesFor(offerProduct('anfrage-assistent'), 'de')[1], ui)).toBe(`ab 49${nbsp}€ pro Monat`);
    expect(formatPriceLine(priceLinesFor(offerProduct('auftrag-ohne-zettel'), 'de')[0], ui)).toBe(`ab 3.900${nbsp}€ einmalig`);
  });

  it('keeps the release switches off', () => {
    expect(SITE_CONFIG.features.positioningV2).toBe(false);
  });
});

describe('offer: texts', () => {
  for (const lang of ['de', 'tr'] as const) {
    const text = offerTextFor(lang);

    it(`fills every required field of every product in ${lang}`, () => {
      for (const id of OFFER_PRODUCT_IDS) {
        const product = text.products[id];
        for (const field of PRODUCT_FIELDS) expect(product[field].trim(), `${id}.${field}`).not.toBe('');
        expect(product.steps, `${id}.steps`).toHaveLength(4);
        for (const step of product.steps) {
          expect(step.title.trim(), `${id} step title`).not.toBe('');
          expect(step.body.trim(), `${id} step body`).not.toBe('');
        }
        expect(product.faq.length, `${id}.faq`).toBeGreaterThanOrEqual(1);
        for (const item of product.faq) expect(`${item.q}${item.a}`.trim(), `${id} faq`).not.toBe('');
        expect(product.metaTitle.length, `${id} title`).toBeLessThanOrEqual(60);
        expect(product.metaDescription.length, `${id} description`).toBeLessThanOrEqual(155);
      }
    });

    it(`fills the positioning, the layers and the case study in ${lang}`, () => {
      expect(text.positioning.oneSentence.trim()).not.toBe('');
      expect(text.positioning.threeSentences.trim()).not.toBe('');
      expect(text.layers.layers).toHaveLength(4);
      expect(text.caseStudy.body.trim()).not.toBe('');
      expect(text.head.situations).toHaveLength(3);
      for (const s of text.head.situations) {
        expect(productsOf(lang).map(p => p.id), `${lang} situation "${s.label}"`).toContain(s.product);
      }
    });
  }

  it('says under the prices that the offer is for businesses only, net of VAT', () => {
    expect(offerTextFor('de').ui.b2bNote).toBe('Angebote richten sich nur an Unternehmer (§ 14 BGB). Preise zzgl. USt.');
    expect(offerTextFor('tr').ui.b2bNote).not.toBe('');
  });

  it('names no amount of money in the Turkish texts', () => {
    expect(JSON.stringify(offerTextFor('tr'))).not.toMatch(/€|\bEUR\b|\beuro/i);
  });
});
