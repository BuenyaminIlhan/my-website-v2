import { describe, it, expect } from 'vitest';
import { Route } from '@angular/router';
import { siteRoutes } from './app.routes';
import { ProductPage } from './product-page/product-page';
import { CasePage } from './case-page/case-page';
import { SolutionPage } from './solution-page/solution-page';
import { DigitalCheckPage } from './digital-check-page/digital-check-page';
import { requiredSlug } from './i18n/route-map';

const off = { positioningV2: false };
const on = { positioningV2: true };
const find = (tree: Route[], path: string) => tree.find(route => route.path === path);
const load = async (route: Route | undefined) => route?.loadComponent?.();

describe('routes behind positioningV2', () => {
  it('leaves the site as it is while the switch is off', async () => {
    const de = siteRoutes(['de', 'en'], off);
    expect(find(de, 'auftrag-ohne-zettel')).toBeUndefined();
    expect(find(de, 'angebot-aus-sprachnotiz')).toBeUndefined();
    expect(find(de, 'betrieb-und-sichtbarkeit')).toBeUndefined();
    expect(await load(find(de, 'anfrage-assistent'))).toBe(SolutionPage);
    expect(await load(find(de, 'digital-check'))).toBe(DigitalCheckPage);
    expect(siteRoutes(['de', 'en']).map(r => r.path)).toEqual(de.map(r => r.path));
  });

  it('serves the five product pages of softlyx.de while the switch is on, the two old addresses included', async () => {
    const de = siteRoutes(['de', 'en'], on);
    for (const key of ['digital-check', 'anfrage-assistent', 'auftrag-ohne-zettel', 'angebot-aus-sprachnotiz', 'betrieb-und-sichtbarkeit'] as const) {
      const route = find(de, requiredSlug(key, 'de'));
      expect(route?.data, key).toEqual({ lang: 'de', pageKey: key });
      expect(route?.canActivate?.length, key).toBe(1);
      expect(await load(route), key).toBe(ProductPage);
    }
  });

  it('keeps the other assistant pages and every other address of the German site', async () => {
    const de = siteRoutes(['de', 'en'], on);
    const before = new Set(siteRoutes(['de', 'en'], off).map(r => r.path));
    const after = new Set(de.map(r => r.path));
    for (const path of before) expect(after.has(path), `${path} must stay`).toBe(true);
    expect(await load(find(de, 'buero-assistent'))).toBe(SolutionPage);
    expect(await load(find(de, 'wissens-assistent'))).toBe(SolutionPage);
  });

  it('leaves the English pages alone', async () => {
    const en = siteRoutes(['de', 'en'], on).find(route => route.path === 'en')?.children ?? [];
    expect(await load(find(en, 'enquiry-assistant'))).toBe(SolutionPage);
    expect(find(en, 'auftrag-ohne-zettel')).toBeUndefined();
  });

  it('serves softlyx.tr four products with Turkish slugs, and not the voice quote', async () => {
    const tr = siteRoutes(['tr'], on);
    for (const key of ['digital-check', 'anfrage-assistent', 'auftrag-ohne-zettel', 'betrieb-und-sichtbarkeit'] as const) {
      expect(await load(find(tr, requiredSlug(key, 'tr'))), key).toBe(ProductPage);
    }
    expect(find(tr, 'kagitsiz-is-takibi')?.data).toEqual({ lang: 'tr', pageKey: 'auftrag-ohne-zettel' });
    expect(tr.some(route => route.path === 'angebot-aus-sprachnotiz')).toBe(false);
    expect(await load(find(tr, 'ofis-asistani'))).toBe(SolutionPage);
  });
});

describe('the case study route', () => {
  const caseRoute = (features: Record<string, boolean>, lang: 'de' | 'tr') =>
    find(siteRoutes(lang === 'de' ? ['de', 'en'] : ['tr'], features), requiredSlug('referenz-hausvio', lang));

  it('exists only while positioningV2 or caseHausvio is on, in German and Turkish', async () => {
    expect(caseRoute({}, 'de')).toBeUndefined();
    expect(caseRoute({ scene: true }, 'tr')).toBeUndefined();
    const cases: Record<string, boolean>[] = [{ positioningV2: true }, { caseHausvio: true }];
    for (const features of cases) {
      expect(caseRoute(features, 'de')?.data).toEqual({ lang: 'de', pageKey: 'referenz-hausvio' });
      expect(caseRoute(features, 'tr')?.data).toEqual({ lang: 'tr', pageKey: 'referenz-hausvio' });
      expect(await load(caseRoute(features, 'de'))).toBe(CasePage);
    }
  });
});
