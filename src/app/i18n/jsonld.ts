import { Lang, ServicePageContent } from './translations';
import { AreaPageKey, AreaPageKeyTr, absoluteUrl, PageKey, requiredPagePath, urlPathFor } from './route-map';
import { SITE_CONFIG } from '../config/site.config';
import { SITES, SiteId } from '../config/sites';
import { SITE_ID } from '../config/site-id';
import { tr } from './tr';
import { AREA_PLACES_DE } from './sections/area-places.de';
import { AREA_PLACES_TR } from './sections/area-places.tr';
import { solutionsDe } from './sections/solutions.de';
import { SolutionsText, solutionsEn } from './sections/solutions.en';
import { softwareDe } from './sections/software.de';
import { SoftwareText, softwareEn } from './sections/software.en';
import { referencesPageDe } from './sections/references-page.de';
import { referencesPageEn } from './sections/references-page.en';
import { solutionsTr } from './sections/solutions.tr';
import { softwareTr } from './sections/software.tr';
import { referencesPageTr } from './sections/references-page.tr';

const BASE = SITE_CONFIG.baseUrl;

/** Turkish: the description of the Turkish home page, the approved text closest to this line. */
const SERVICE_DESC: Record<Lang, string> = {
  tr: tr.meta.homeDesc,
  de: 'Softlyx baut Software für Betriebe: Sie nimmt Anfragen entgegen, bereitet Angebote vor und hält das Wissen im Betrieb. Dazu Web-Apps, Apps für iPhone und Android und Websites.',
  en: 'Softlyx builds software for businesses: it takes enquiries, prepares quotes and keeps the know-how in the business. Plus web apps, apps for iPhone and Android, and websites.',
};

/** Turkish as on the former softlyx.tr. */
const CATALOG_NAME: Record<Lang, string> = { de: 'Software für Ihren Betrieb', en: 'Software for your business', tr: 'Hizmetler' };

/**
 * The offer as the home page tells it: the three solutions, then the three kinds of
 * software. Read from the texts of those two sections, so the graph cannot drift
 * from the page. No prices: Softlyx publishes none (plan, section 3).
 */
const OFFER_SECTIONS: Record<Lang, { solutions: SolutionsText; software: SoftwareText }> = {
  de: { solutions: solutionsDe, software: softwareDe },
  en: { solutions: solutionsEn, software: softwareEn },
  tr: { solutions: solutionsTr, software: softwareTr },
};

/** The address of a page an offer has, from the route map; nothing where it has none. */
function offerUrl(page: PageKey | undefined, lang: Lang): { url?: string } {
  const path = page === undefined ? undefined : urlPathFor(page, lang);
  return path === undefined ? {} : { url: absoluteUrl(path, lang) };
}

function offersOf(lang: Lang): { name: string; description: string; url?: string }[] {
  const { solutions, software } = OFFER_SECTIONS[lang];
  return [
    // Each solution has a page of its own, so its offer carries that page's address.
    ...solutions.cards.map(card => ({ name: card.title, description: card.body, ...offerUrl(card.link?.page, lang) })),
    ...software.cards.map(card => ({ name: card.title, description: card.body })),
  ];
}

/** The home page of this site in its own language — the address every own-site reference below points at. */
const HOME_URL = absoluteUrl(requiredPagePath('home', SITES[SITE_ID].defaultLocale));

/** The logo wordmark, given to search engines as an alternate spelling of the brand. */
const BRAND_WORDMARK = 'softlyx_';

/** Places the owner also visits that have no page of their own (Waldbröl: Oberbergischer Kreis). */
const EXTRA_PLACES_DE: readonly string[] = ['Troisdorf', 'Lohmar', 'Much', 'Waldbröl'];

/** Where the business sits and works, per site: its address, its service area and its country. */
interface BusinessPlace {
  address: Record<string, string>;
  areaServed: readonly Record<string, string>[];
  country: string;
}

/**
 * softlyx.de: the address for local search is the town only, no street. Softlyx receives no
 * customers there, and the Google Business Profile hides its address as a service-area
 * business (owner's SEO brief of 2026-12-18). The area is where the owner visits customers —
 * customers do not come to him. It mirrors the service area of the Google Business Profile
 * (user decision 2026-10-21); the site texts name the four places with a page of their own
 * (area-places.de.ts). Troisdorf, Lohmar, Much and Waldbröl are in the profile and here
 * only, without a page or visible text (owner, 2026-12-19). Websites themselves are delivered nationwide, see the Service
 * nodes. Both lists of places are read here, so both stay in one chunk with the footer.
 *
 * softlyx.tr: the town of the Turkish legal notice (Künye) and the seven cities that have a
 * page of their own.
 */
export const BUSINESS_PLACE: Readonly<Record<SiteId, BusinessPlace>> = {
  de: {
    address: { '@type': 'PostalAddress', postalCode: '53721', addressLocality: 'Siegburg', addressCountry: 'DE' },
    areaServed: [
      ...Object.values(AREA_PLACES_DE).map(name => ({ '@type': 'City', name })),
      // Also in the Business Profile since 2026-12-19, without a page of their own.
      ...EXTRA_PLACES_DE.map(name => ({ '@type': 'City', name })),
      { '@type': 'AdministrativeArea', name: 'Rhein-Sieg-Kreis' },
    ],
    country: 'DE',
  },
  tr: {
    address: { '@type': 'PostalAddress', postalCode: '45400', addressLocality: 'Turgutlu', addressRegion: 'Manisa', addressCountry: 'TR' },
    areaServed: Object.values(AREA_PLACES_TR).map(name => ({ '@type': 'City', name })),
    country: 'TR',
  },
};

/** The place of the site being built. */
const PLACE = BUSINESS_PLACE[SITE_ID];

const PROJECTS = [
  { pos: 1, type: 'WebApplication', name: 'HausVio', url: 'https://hausvio.de/', category: 'BusinessApplication' },
  { pos: 2, type: 'WebApplication', name: 'Zephir', url: 'https://badeo.net/', category: 'BusinessApplication' },
];

/**
 * The business as author, publisher or provider on pages outside the home page graph.
 * It carries the name itself: a bare @id points into a graph that page does not have.
 * The name is the bare brand, exactly as on the Google Business Profile, in every
 * language. The owner's personal name stays out of what Google shows (user decision
 * 2026-10-14) — only the legal notice names him, as the law requires.
 */
export function serviceRef(): object {
  return {
    '@type': 'ProfessionalService',
    '@id': `${BASE}/#service`,
    name: SITE_CONFIG.brandName,
    url: HOME_URL,
    logo: `${BASE}/brand/avatar-square-dark.svg`,
  };
}

/**
 * E.164 form of a number stored without '+', or nothing at all: an empty number is a
 * supported config state and must not become "telephone": "+".
 */
export function e164(digits: string): { telephone: string } | Record<string, never> {
  return digits ? { telephone: `+${digits}` } : {};
}

/**
 * The business for local search: who it is, where it is based, where it works and how to
 * reach it. The same node, under the same @id, on the home page and on the pages for the
 * places, so search engines read one business.
 */
function businessNode(lang: Lang): Record<string, unknown> {
  return {
    ...serviceRef(),
    alternateName: BRAND_WORDMARK,
    description: SERVICE_DESC[lang],
    areaServed: PLACE.areaServed,
    knowsLanguage: ['de', 'en', 'tr'],
    address: PLACE.address,
    // The voice line, not WhatsApp: a different number (user, 2026-10-13).
    ...e164(SITE_CONFIG.phoneNumber),
    email: SITE_CONFIG.email,
  };
}

function serviceNode(lang: Lang, homeUrl: string): object {
  return {
    ...businessNode(lang),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      // The solutions section carries the #offers anchor the older pages link to.
      '@id': `${homeUrl}#offers`,
      name: CATALOG_NAME[lang],
      itemListElement: offersOf(lang).map(offer => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', ...offer },
      })),
    },
  };
}

function websiteNode(lang: Lang): object {
  return {
    '@type': 'WebSite',
    '@id': `${BASE}/#website`,
    url: `${BASE}/`,
    // Google shows WebSite.name as the site name above the result.
    name: SITE_CONFIG.brandName,
    alternateName: BRAND_WORDMARK,
    publisher: { '@id': `${BASE}/#service` },
    inLanguage: lang,
  };
}

/** What the site calls its list of projects: the name of the references page. */
const PROJECTS_NAME: Record<Lang, string> = { de: referencesPageDe.name, en: referencesPageEn.name, tr: referencesPageTr.name };

function projectsNode(lang: Lang): object {
  return {
    '@type': 'ItemList',
    '@id': `${BASE}/#projects`,
    name: PROJECTS_NAME[lang],
    author: { '@id': `${BASE}/#service` },
    itemListElement: PROJECTS.map(p => ({
      '@type': 'ListItem',
      position: p.pos,
      item: {
        '@type': p.type,
        name: p.name,
        ...(p.url ? { url: p.url } : {}),
        ...(p.category ? { applicationCategory: p.category } : {}),
        author: { '@id': `${BASE}/#service` },
      },
    })),
  };
}

/** Turkish as on the former softlyx.tr. */
const HOME_CRUMB: Record<Lang, string> = { de: 'Startseite', en: 'Home', tr: 'Ana sayfa' };

/** Home, then the page itself: the breadcrumb Google can show instead of the bare URL. */
function breadcrumb(lang: Lang, name: string, url: string): object {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: HOME_CRUMB[lang], item: absoluteUrl(requiredPagePath('home', lang), lang) },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  };
}

/** The address of a page in a locale; a page without one is a routing bug, so this throws. */
function pageUrl(lang: Lang, key: PageKey, who: string): string {
  // Falling back to '' would name the home page as this page and the last crumb.
  const path = urlPathFor(key, lang);
  if (path === undefined) throw new Error(`${who}: page "${key}" has no URL in locale "${lang}"`);
  return absoluteUrl(path, lang);
}

/** One part of a service that is offered on its own; url only where it has a page. */
export interface ServicePart {
  name: string;
  description: string;
  url?: string;
}

/**
 * What the graph of a page about one service names: the service and one line about it.
 * A page that gives an overview of several services also lists them as parts.
 */
export interface ServiceSummary {
  name: string;
  description: string;
  parts?: readonly ServicePart[];
}

/** The parts of a service as a catalogue of offers, the way the home page lists its offer. No prices. */
function partsCatalog(name: string, parts: readonly ServicePart[]): object {
  return {
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name,
      itemListElement: parts.map(part => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', ...part } })),
    },
  };
}

/**
 * JSON-LD @graph of a page about one service: the breadcrumb Google can show instead
 * of the bare URL, and the service itself, offered by the business node of the home
 * page. No offer with a price and no markup for questions: Softlyx publishes no prices,
 * and Google no longer reads FAQ markup (SPEC 3.1).
 */
export function buildServiceGraph(lang: Lang, key: PageKey, service: ServiceSummary): object {
  const url = pageUrl(lang, key, 'buildServiceGraph');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb(lang, service.name, url),
      {
        '@type': 'Service',
        name: service.name,
        description: service.description,
        url,
        inLanguage: lang,
        provider: serviceRef(),
        areaServed: [PLACE.country],
        ...(service.parts ? partsCatalog(service.name, service.parts) : {}),
      },
    ],
  };
}

/**
 * JSON-LD @graph of a page for one place: the breadcrumb, the business with its address
 * and service area, and the offer for that place, provided by the business.
 */
export function buildAreaGraph(lang: Lang, key: AreaPageKey | AreaPageKeyTr, page: { name: string; city: string }): object {
  const url = pageUrl(lang, key, 'buildAreaGraph');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb(lang, page.name, url),
      businessNode(lang),
      {
        '@type': 'Service',
        name: page.name,
        url,
        inLanguage: lang,
        provider: { '@id': `${BASE}/#service` },
        areaServed: { '@type': 'City', name: page.city },
      },
    ],
  };
}

/** One project of the references page: its name and the one line that says what it is. */
export interface ReferenceSummary {
  name: string;
  description: string;
}

/**
 * JSON-LD @graph of the references page: the breadcrumb and a plain list of the projects,
 * each with its name and one line. No ratings, no stars and no review markup: the page
 * shows none, and markup for something the visitor cannot see is exactly what search
 * engines penalise.
 */
export function buildReferencesGraph(lang: Lang, key: PageKey, page: { name: string; projects: readonly ReferenceSummary[] }): object {
  const url = pageUrl(lang, key, 'buildReferencesGraph');
  return {
    '@context': 'https://schema.org',
    '@graph': [
      breadcrumb(lang, page.name, url),
      {
        '@type': 'ItemList',
        name: page.name,
        url,
        inLanguage: lang,
        itemListElement: page.projects.map((project, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'SoftwareApplication',
            name: project.name,
            description: project.description,
            applicationCategory: 'BusinessApplication',
            author: serviceRef(),
          },
        })),
      },
    ],
  };
}

/** The graph of a service page, named by its h1. */
export function buildServicePageGraph(lang: Lang, key: PageKey, page: ServicePageContent): object {
  return buildServiceGraph(lang, key, { name: page.h1, description: page.metaDescription });
}

/**
 * Localized site-wide JSON-LD @graph, injected on the home page of each locale. No
 * markup for questions: the questions section stays plain page content (plan).
 */
export function buildSiteGraph(lang: Lang): object {
  // The catalogue's @id is derived from this URL, so it has to be the same one
  // SeoService writes as the canonical link on the page, hence the shared helper.
  const homeUrl = absoluteUrl(requiredPagePath('home', lang), lang);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      serviceNode(lang, homeUrl),
      websiteNode(lang),
      projectsNode(lang),
    ],
  };
}
