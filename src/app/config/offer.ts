import type { SiteId } from './sites';
import type { Lang } from '../i18n/translations';
import type { PageKey } from '../i18n/route-map';
import { OFFER_PRODUCT_IDS, type OfferProductId, type OfferText, type OfferUi } from '../i18n/sections/offer.types';
import { offerDe } from '../i18n/sections/offer.de';
import { offerTr } from '../i18n/sections/offer.tr';

export { OFFER_PRODUCT_IDS };
export type { OfferProductId };

/**
 * The offer of Softlyx in one place (concept of 2026-12-19, sections 1 and 2): the five
 * products with their page, their sites and their entry prices. Every page that names a
 * product or a price reads it from here; the words come from i18n/sections/offer.<lang>.ts.
 * No template and no text file holds an amount of money (offer.spec.ts checks it).
 *
 * The switch SITE_CONFIG.features.positioningV2 decides whether the pages that read this
 * are shown at all.
 */

/** What a price line is for: the main price, the running price, or a website build. */
export type PriceRole = 'main' | 'running' | 'website';

export interface PriceLine {
  /** Net amount in euro cent. */
  cents: number;
  /** `once` is paid once, `month` every month. */
  unit: 'once' | 'month';
  /** True for an entry price ("ab"). */
  from: boolean;
  role: PriceRole;
}

export interface OfferProduct {
  /** Stable id; also the key of the product's page in routes.json. */
  id: OfferProductId;
  /** The product's page. Same as `id`, typed as a page key so a link cannot name a missing page. */
  path: PageKey;
  /** The sites that offer it. A product of one site only gets no page on the other. */
  sites: readonly SiteId[];
  /**
   * Entry prices per site, main line first. `null` = no price shown: softlyx.tr shows none
   * until Büny sets Turkish prices (decision of 2026-12-19). Prices rise with references.
   */
  prices: Record<SiteId, readonly PriceLine[] | null>;
}

const line = (cents: number, unit: PriceLine['unit'], from: boolean, role: PriceRole): PriceLine => ({ cents, unit, from, role });

export const OFFER_PRODUCTS: readonly OfferProduct[] = [
  {
    id: 'digital-check',
    path: 'digital-check',
    sites: ['de', 'tr'],
    prices: { de: [line(19000, 'once', false, 'main')], tr: null },
  },
  {
    id: 'anfrage-assistent',
    path: 'anfrage-assistent',
    sites: ['de', 'tr'],
    prices: { de: [line(190000, 'once', true, 'main'), line(4900, 'month', true, 'running')], tr: null },
  },
  {
    id: 'auftrag-ohne-zettel',
    path: 'auftrag-ohne-zettel',
    sites: ['de', 'tr'],
    prices: { de: [line(390000, 'once', true, 'main'), line(4900, 'month', true, 'running')], tr: null },
  },
  {
    id: 'angebot-aus-sprachnotiz',
    path: 'angebot-aus-sprachnotiz',
    // Turkish only after the voice function has been tested in Turkish (concept, section 3).
    sites: ['de'],
    prices: { de: [line(290000, 'once', true, 'main')], tr: null },
  },
  {
    id: 'betrieb-und-sichtbarkeit',
    path: 'betrieb-und-sichtbarkeit',
    sites: ['de', 'tr'],
    prices: { de: [line(7900, 'month', true, 'main'), line(149000, 'once', true, 'website')], tr: null },
  },
];

/** The texts of a language. English has none: the offer exists on softlyx.de in German and on softlyx.tr in Turkish. */
export function offerTextFor(lang: Lang): OfferText {
  return lang === 'tr' ? offerTr : offerDe;
}

/** The site a language belongs to, as far as the offer is concerned. */
export function offerSiteOf(lang: Lang): SiteId {
  return lang === 'tr' ? 'tr' : 'de';
}

export function offerProduct(id: OfferProductId): OfferProduct {
  const found = OFFER_PRODUCTS.find(p => p.id === id);
  if (found === undefined) throw new Error(`offer.ts has no product "${id}"`);
  return found;
}

/** The products a site offers, in the order of the offer. */
export function productsOf(site: SiteId): readonly OfferProduct[] {
  return OFFER_PRODUCTS.filter(p => p.sites.includes(site));
}

/** The price lines to show for a product on a site; empty where the site shows no price. */
export function priceLinesFor(product: OfferProduct, site: SiteId): readonly PriceLine[] {
  return product.prices[site] ?? [];
}

const EURO = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });

/** One price line as words, e.g. "ab 1.900 € einmalig". The wording comes from the texts. */
export function formatPriceLine(priceLine: PriceLine, ui: Pick<OfferUi, 'from' | 'once' | 'perMonth'>): string {
  const amount = EURO.format(priceLine.cents / 100);
  const unit = priceLine.unit === 'once' ? ui.once : ui.perMonth;
  return [priceLine.from ? ui.from : '', amount, unit].filter(Boolean).join(' ');
}
