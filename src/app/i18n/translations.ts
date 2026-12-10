import type { PageKey } from './route-map';

export type Lang = 'de' | 'en';

/**
 * Locales that get their own routed URL tree. '/' = de, '/en/...'.
 * Turkish is not a locale of this site: it lives on its own domain
 * (SITE_CONFIG.turkishSiteUrl) with its own legal texts. The web server
 * redirects the former /tr/... URLs there (public/.htaccess).
 */
export const SUPPORTED_LOCALES: Lang[] = ['de', 'en'];

export interface OfferItem {
  title: string;
  desc: string;
  points: string[];
  /** Content key — identical across locales; the localized URL comes from the route map. */
  slug: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  role: string;
  rating: number;
}

/** A pointer to a page of routes.json — a typo in the key is a compile error. */
export interface PageLink { text: string; linkLabel: string; page: PageKey; article?: never }

/**
 * A pointer from one page to another: a sentence and the link that ends it. Exactly one
 * target — a page of routes.json or a blog article by its id. An article id is not
 * checked by the compiler; service-page.spec resolves every link that the content uses.
 */
export type ContentLink = PageLink | { text: string; linkLabel: string; article: string; page?: never };

/** One block of a longer service page. */
export interface ServiceSection {
  h2: string;
  paragraphs?: string[];
  list?: string[];
  /** Renders the list as numbered steps. */
  ordered?: boolean;
  table?: { head: string[]; rows: string[][] };
  related?: ContentLink;
}

export interface ServicePageContent {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  intro: string[];
  /**
   * The short pages list what is included; a long page tells it in `sections` instead.
   * Title and list come together — service-page.spec checks every page for it.
   */
  includedTitle?: string;
  included?: string[];
  sections?: ServiceSection[];
  /** Questions of this page, with their heading — one object, so neither comes alone. */
  faq?: { title: string; items: { q: string; a: string }[] };
  /** A pointer shown before the call to action, e.g. to a more specific page. */
  related?: ContentLink;
  forWhoTitle: string;
  forWho: string;
  ctaTitle: string;
  ctaText: string;
  ctaButton: string;
  overviewLink: string;
}

export type ProjectTypeKey =
  | 'assistant' | 'digitalCheck' | 'website' | 'webApp' | 'mobileApp' | 'optimization' | 'maintenance' | 'other';

export interface LangTranslations {
  nav:       { contact: string; cta: string };
  offers:    { items: OfferItem[] };
  reviews:   { label: string; title: string; sub: string; empty: string; cta: string };
  servicePages: Record<string, ServicePageContent>;
  portfolio: { label: string; title: string; sub: string; demo: string; pitch: string; github: string; liveProduct: string; responsive: string };
  contact:   { name: string; email: string; topic: string; topicGeneral: string; message: string; namePh: string; emailPh: string; messagePh: string; send: string; sending: string; successTitle: string; successSub: string; sendAnother: string; error: string; privacyNote: { text: string; linkLabel: string } };
  notFound:  { title: string; sub: string; home: string; contact: string };
  footer:    { legal: string; privacy: string; back: string; contactTitle: string; location: string; noTracking: string; tagline: string; craftsmenLink?: string };
  meta: {
    homeTitle: string; homeDesc: string;
    blogTitle: string; blogDesc: string;
    legalTitle: string; legalDesc: string;
    privacyTitle: string; privacyDesc: string;
    notFoundTitle: string; notFoundDesc: string;
  };
  blogUi: { eyebrow: string; h1: string; sub: string; minRead: string; readMore: string; backToAll: string; cta: string };
  whatsapp: { aria: string; prefill: string; cta: string; short: string };
  wizard: {
    steps: string[];
    typeTitle: string;
    types: { key: ProjectTypeKey; label: string; desc: string }[];
    frameTitle: string;
    timelineLabel: string; timelines: string[];
    detailsLabel: string; detailsPh: string;
    contactTitle: string;
    next: string; back: string; optional: string; mailFallback: string;
  };
}
