/** The five products of the offer (concept of 2026-12-19, section 2). The id is also the page key. */
export const OFFER_PRODUCT_IDS = [
  'digital-check',
  'anfrage-assistent',
  'auftrag-ohne-zettel',
  'angebot-aus-sprachnotiz',
  'betrieb-und-sichtbarkeit',
] as const;

export type OfferProductId = (typeof OFFER_PRODUCT_IDS)[number];

/** One step of how a product is delivered. */
export interface OfferStep {
  title: string;
  body: string;
}

/** The texts of one product in one language. Every field must be filled (offer.spec.ts). */
export interface OfferProductText {
  /** Everyday name, as on the tile and in the menu. */
  name: string;
  /** The problem in one sentence, in the owner's words. */
  problem: string;
  /** What the owner sees afterwards. */
  result: string;
  /** Example trades, one short line. */
  trades: string;
  /** How long it takes, one short line. */
  duration: string;
  /** What gets measured to see that it works. */
  metric: string;
  /** A short remark under the price, e.g. that it counts towards a project. Prices themselves are in offer.ts. */
  priceNote: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  /** Exactly four steps. */
  steps: readonly OfferStep[];
  faq: readonly { q: string; a: string }[];
  /** Sentence before the button at the end of the page. */
  ctaText: string;
}

/** Words around the numbers and headings of the product tiles and pages. */
export interface OfferUi {
  from: string;
  once: string;
  perMonth: string;
  net: string;
  /** Sentence under every price: the offer is for businesses only, prices without VAT (not shown where no price is). */
  b2bNote: string;
  /** Names of the price lines that are not the main one. */
  roleRunning: string;
  roleWebsite: string;
  problemLabel: string;
  resultLabel: string;
  durationLabel: string;
  metricLabel: string;
  tradesLabel: string;
  priceLabel: string;
  /** Shown in place of a price where the site shows none (softlyx.tr). */
  priceOnRequest: string;
  stepsHeading: string;
  faqHeading: string;
  tileLink: string;
  /** Button to the digital check on tiles, pages and the head of the home page. */
  checkButton: string;
  contactButton: string;
  tilesEyebrow: string;
  tilesHeading: string;
}

/** The "everything from one hand" graphic: four layers, one sentence each. */
export interface OfferLayers {
  eyebrow: string;
  heading: string;
  lead: string;
  layers: readonly { title: string; body: string }[];
  /** Alternative text of the graphic. */
  graphicLabel: string;
}

/** The short case study on the home page and its long page. */
export interface OfferCase {
  eyebrow: string;
  heading: string;
  body: string;
  link: string;
}

/** One everyday situation in the head of the home page, with the product it leads to. */
export interface OfferSituation {
  label: string;
  product: OfferProductId;
}

export interface OfferText {
  positioning: {
    /** The one sentence under the headline. */
    oneSentence: string;
    /** Three sentences for the lead and for search engines. */
    threeSentences: string;
  };
  head: { eyebrow: string; title: string; situationsLabel: string; situations: readonly OfferSituation[] };
  ui: OfferUi;
  layers: OfferLayers;
  caseStudy: OfferCase;
  products: Record<OfferProductId, OfferProductText>;
}
