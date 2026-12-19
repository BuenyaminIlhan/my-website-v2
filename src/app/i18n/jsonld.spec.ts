import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { DOCUMENT } from '@angular/common';
import { BUSINESS_PLACE, buildAreaGraph, buildReferencesGraph, buildServicePageGraph, buildSiteGraph, e164 } from './jsonld';
import {
  ENQUIRY_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, absoluteUrl, PageKey, urlPathFor,
} from './route-map';
import { de } from './de';
import { en } from './en';
import { tr } from './tr';
import { Lang, LangTranslations } from './translations';
import { SeoService } from '../services/seo.service';
import { SITE_CONFIG } from '../config/site.config';
import { namesOwner } from '../../testing/owner-name';
import { checkRule } from '../../testing/text-rules';
import { solutionsDe } from './sections/solutions.de';
import { solutionsEn } from './sections/solutions.en';
import { softwareDe } from './sections/software.de';
import { softwareEn } from './sections/software.en';
import { solutionsTr } from './sections/solutions.tr';
import { softwareTr } from './sections/software.tr';
import { AREA_PLACES_TR } from './sections/area-places.tr';

const BASE = SITE_CONFIG.baseUrl;
const T: Record<Lang, LangTranslations> = { de, en, tr };

interface Catalogue {
  '@id': string;
  name: string;
  itemListElement: { '@type': string; itemOffered: { '@type': string; name: string; description: string; url?: string } }[];
}

/** Reads one node out of the @graph. A missing node is a broken graph, not a test case. */
function nodeOf(graph: object, type: string): Record<string, string> {
  const nodes = (graph as { '@graph': Record<string, string>[] })['@graph'];
  const node = nodes.find(n => n['@type'] === type);
  if (!node) throw new Error(`no ${type} node in the graph`);
  return node;
}

describe('buildSiteGraph', () => {
  let document: Document;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    document = TestBed.inject(DOCUMENT);
  });

  afterEach(() => {
    document.head
      .querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta')
      .forEach(el => el.remove());
  });

  /** The offer catalogue of a locale; its @id carries the home URL the graph is anchored on. */
  const catalogueOf = (lang: Lang) =>
    (nodeOf(buildSiteGraph(lang), 'ProfessionalService') as unknown as { hasOfferCatalog: Catalogue }).hasOfferCatalog;

  const homeOf = (lang: Lang) => catalogueOf(lang)['@id'].replace(/#offers$/, '');

  for (const lang of ['de', 'en'] as Lang[]) {
    it(`names the ${lang} home page in the form the server serves`, () => {
      expect(homeOf(lang)).toBe(lang === 'de' ? `${BASE}/` : `${BASE}/en/`);
    });
  }

  it('keeps the owner\'s name out of everything Google shows (user decision 2026-10-14)', () => {
    for (const lang of ['de', 'en', 'tr'] as Lang[]) {
      const t = T[lang];
      expect(namesOwner(JSON.stringify(buildSiteGraph(lang)))).toBe(false);
      for (const [key, page] of Object.entries(t.servicePages)) {
        expect(namesOwner(JSON.stringify(buildServicePageGraph(lang, key as PageKey, page)))).toBe(false);
        expect(namesOwner(page.metaTitle + page.metaDescription)).toBe(false);
      }
      // Titles and descriptions are what the search result shows.
      for (const text of Object.values(t.meta)) expect(namesOwner(text)).toBe(false);
    }
  });

  it('recognises the name in every spelling it could come back in, but not the domain', () => {
    // Invisible and combining characters are written as escapes on purpose: as raw
    // characters an editor could normalise them away and the case would test nothing.
    for (const spelling of ['B\u00FCnyamin', 'ILHAN', 'B&uuml;nyamin', 'Bu\u0308nyamin', 'Buenyamin',
      'Bunyamin',
      // The old LinkedIn link is exactly how it would most likely return.
      'https://www.linkedin.com/in/b%C3%BCnyamin-ilhan/',
      // Turkish dotted capital and dotless i: /i alone folds neither.
      '\u0130lhan', '\u0130LHAN', '\u0131lhan',
      // Entities: numeric in any case and padding, with or without the semicolon
      // (browsers render all of them), and entities splitting the name.
      'B&#xFC;nyamin', 'B&#xdc;NYAMIN', 'B&#x00fc;nyamin', 'B&#252;nyamin', 'B&#xFCnyamin', 'B&uumlnyamin',
      'Il&shy;han', 'I&#108;han', 'Il&lrm;han', 'Il&zwnj;han', 'Il&ZeroWidthSpace;han', 'B&uacute;nyamin',
      '&Idot;lhan', '&imath;lhan',
      // Format characters and a combining grapheme joiner splitting the name, and a
      // soft hyphen between a base letter and its combining mark.
      'Il\u200Bhan', 'Il\u200Ehan', 'Il\u200Fhan', 'Il\u034Fhan', 'Bu\u00AD\u0308nyamin',
      // One broken byte must not leave the valid ones in the same run undecoded.
      '%FF%42%C3%BCnyamin']) {
      expect(namesOwner(spelling), spelling).toBe(true);
    }
    expect(namesOwner('https://ilhan-buenyamin.com/en/')).toBe(false);
    expect(namesOwner('mail@ilhan-buenyamin.com')).toBe(false);
    expect(namesOwner('Softlyx \u2014 Web- & App-Entwicklung')).toBe(false);
    expect(namesOwner('%E0%A4%A broken escape, &#99999999; huge entity')).toBe(false);
  });

  it('gives the business its town without a street, its mail and the number for voice calls', () => {
    const service = nodeOf(buildSiteGraph('de'), 'ProfessionalService') as unknown as {
      address: Record<string, string>;
      telephone: string;
    };

    // The street stays out: Softlyx receives no customers there (SEO brief of 2026-12-18).
    expect(service.address).toEqual({
      '@type': 'PostalAddress', postalCode: '53721', addressLocality: 'Siegburg', addressCountry: 'DE',
    });
    expect((service as unknown as { email: string }).email).toBe(SITE_CONFIG.email);
    // Literal on purpose: it has to equal the Business Profile and the legal notice
    // (0173 2856136). WhatsApp has a different number.
    expect(service.telephone).toBe('+491732856136');
    expect(service.telephone).not.toBe(`+${SITE_CONFIG.whatsappNumber}`);
  });

  it('names the places the owner visits as its service area, in every language', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const service = nodeOf(buildSiteGraph(lang), 'ProfessionalService') as unknown as {
        areaServed: { '@type': string; name: string }[];
      };
      // Literal on purpose: it has to equal the service area of the Business Profile.
      // Sankt Augustin since the SEO brief of 2026-12-18; it lies in the Rhein-Sieg-Kreis.
      expect(service.areaServed).toEqual([
        { '@type': 'City', name: 'Siegburg' },
        { '@type': 'City', name: 'Bonn' },
        { '@type': 'City', name: 'Köln' },
        { '@type': 'City', name: 'Sankt Augustin' },
        // Added to the Business Profile on 2026-12-19; Waldbröl lies in the Oberbergischer Kreis.
        { '@type': 'City', name: 'Troisdorf' },
        { '@type': 'City', name: 'Lohmar' },
        { '@type': 'City', name: 'Much' },
        { '@type': 'City', name: 'Waldbröl' },
        { '@type': 'AdministrativeArea', name: 'Rhein-Sieg-Kreis' },
      ]);
    }
  });

  it('keeps nationwide delivery on the service pages: only the visits are regional', () => {
    const page = de.servicePages['website-erstellen-lassen'];
    const nodes = (buildServicePageGraph('de', 'website-erstellen-lassen', page) as
      { '@graph': Record<string, unknown>[] })['@graph'];
    expect(nodes.find(n => n['@type'] === 'Service')?.['areaServed']).toEqual(['DE']);
  });

  it('carries no markup for questions: the questions section stays plain page content', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const json = JSON.stringify(buildSiteGraph(lang));
      expect(json).not.toContain('FAQPage');
      expect(json).not.toContain('"Question"');
      expect(json).not.toContain('#faq');
    }
  });

  it('offers the three solutions and the three kinds of software of the home page, in that order', () => {
    const sections = { de: [solutionsDe, softwareDe], en: [solutionsEn, softwareEn], tr: [solutionsTr, softwareTr] } as const;
    for (const lang of ['de', 'en', 'tr'] as Lang[]) {
      const [solutions, software] = sections[lang];
      const offered = catalogueOf(lang).itemListElement.map(e => e.itemOffered);
      expect(offered.map(({ name, description }) => ({ name, description }))).toEqual(
        [...solutions.cards, ...software.cards].map(card => ({ name: card.title, description: card.body })),
      );
      expect(offered.every(o => o['@type'] === 'Service')).toBe(true);
      expect(offered).toHaveLength(6);
    }
  });

  it('gives each of the three solutions the address of its own page, taken from the route map', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const urls = catalogueOf(lang).itemListElement.slice(0, 3).map(e => e.itemOffered.url);
      const pages: PageKey[] = [ENQUIRY_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY];
      expect(urls).toEqual(pages.map(page => absoluteUrl(urlPathFor(page, lang) ?? '')));
      expect(urls.every(url => url?.startsWith(`${BASE}/`) && url.endsWith('/'))).toBe(true);
    }
    expect(catalogueOf('en').itemListElement[0].itemOffered.url).toBe(`${BASE}/en/enquiry-assistant/`);
  });

  it('names no price, no price specification and no currency anywhere in the graph', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const json = JSON.stringify(buildSiteGraph(lang));
      expect(json).not.toMatch(/"price/i);
      expect(json).not.toContain('PriceSpecification');
      expect(json).not.toContain('Currency');
      expect(checkRule('currency', json), lang).toEqual([]);
    }
  });

  it('describes the business in the plain voice of the site: no dashes, no talk of AI', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      const json = JSON.stringify(buildSiteGraph(lang));
      expect(checkRule('dash', json), lang).toEqual([]);
      expect(checkRule('ki', json), lang).toEqual([]);
      expect(catalogueOf(lang).name).toBe(lang === 'de' ? 'Software für Ihren Betrieb' : 'Software for your business');
    }
  });

  it('names the business exactly like its Business Profile, in every language', () => {
    for (const lang of ['de', 'en'] as Lang[]) {
      expect(nodeOf(buildSiteGraph(lang), 'ProfessionalService')['name']).toBe('Softlyx');
      expect(nodeOf(buildSiteGraph(lang), 'ProfessionalService')['logo']).toBe(`${BASE}/brand/avatar-square-dark.svg`);
    }
  });

  it('publishes no person: every reference points at the business node', () => {
    const graph = buildSiteGraph('de') as { '@graph': Record<string, unknown>[] };
    expect(graph['@graph'].map(n => n['@type'])).not.toContain('Person');
    expect(graph['@graph'].map(n => n['@type'])).not.toContain('ProfilePage');
    // A reference to #person would now point at nothing.
    expect(JSON.stringify(graph)).not.toContain('#person');
    expect(nodeOf(graph, 'WebSite')['publisher']).toEqual({ '@id': `${BASE}/#service` });
  });

  it('leaves the phone out when no number is configured, instead of publishing "+"', () => {
    expect(e164('')).toEqual({});
    expect(e164('491701234567')).toEqual({ telephone: '+491701234567' });
  });

  it('names the provider of a service page with the same @id as the business on the home page', () => {
    const page = de.servicePages['website-erstellen-lassen'];
    const nodes = (buildServicePageGraph('de', 'website-erstellen-lassen', page) as
      { '@graph': Record<string, unknown>[] })['@graph'];
    const provider = nodes.find(n => n['@type'] === 'Service')?.['provider'] as Record<string, string>;

    expect(provider['@id']).toBe(nodeOf(buildSiteGraph('de'), 'ProfessionalService')['@id']);
    expect(provider['name']).toBe(nodeOf(buildSiteGraph('de'), 'ProfessionalService')['name']);
  });

  it('refuses to build a service page graph for a page without a URL in that locale', () => {
    // The blog has no English page; a silent fallback would name the home page instead.
    expect(() => buildServicePageGraph('en', 'blog', de.servicePages['website-erstellen-lassen']))
      .toThrow(/no URL in locale "en"/);
  });

  it('names the site after the brand, which is what people search for', () => {
    const site = nodeOf(buildSiteGraph('de'), 'WebSite');

    expect(site['name']).toBe('Softlyx');
  });

  it('lists HausVio and Zephir as the projects, numbered without gaps', () => {
    const list = nodeOf(buildSiteGraph('de'), 'ItemList') as unknown as {
      itemListElement: { position: number; item: { name: string } }[];
    };

    expect(list.itemListElement.map(e => e.item.name)).toEqual(['HausVio', 'Zephir']);
    expect(list.itemListElement.map(e => e.position)).toEqual([1, 2]);
  });

  it.each([['de', 'Referenzen'], ['en', 'Projects']] as const)(
    'names the list of projects as the site names its references in %s, not "Portfolio"', (lang, name) => {
      const list = nodeOf(buildSiteGraph(lang), 'ItemList');

      expect(list['name']).toBe(name);
    });

  it('agrees with the canonical link SeoService writes for the same page', () => {
    // Drift detector, not a revert detector: both sides read the same helper, so
    // reverting that helper keeps them equal and only the case above turns red.
    // What this catches is one of the two growing its own URL rule again — which is
    // exactly how blog-article.ts fell a slash behind (cold review 2026-09-10).
    const canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    canonical.setAttribute('href', `${BASE}/`);
    document.head.appendChild(canonical);

    TestBed.inject(SeoService).update({
      title: 'Home',
      description: 'd',
      lang: 'en',
      paths: { de: '', en: 'en' },
    });
    const canonicalHref = document.head
      .querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;

    expect(homeOf('en')).toBe(canonicalHref);
  });
});

/**
 * The texts that promise visits name the same places as areaServed above: the Business
 * Profile is a service-area business, and Google compares profile and site. The four towns
 * without a page (Troisdorf, Lohmar, Much, Waldbröl) are in areaServed only, not in texts.
 */
describe('service area in the site texts', () => {
  const PLACES: Record<'de' | 'en', string[]> = {
    de: ['Siegburg', 'Köln', 'Bonn', 'Rhein-Sieg-Kreis'],
    en: ['Siegburg', 'Cologne', 'Bonn', 'Rhein-Sieg district'],
  };

  /** Every place, in whatever grammatical form the sentence needs ("im Rhein-Sieg-Kreis"). */
  const namesArea = (lang: 'de' | 'en', text: string) => PLACES[lang].every(place => text.includes(place));

  it('offers the first meeting in person in the service area on the craftsmen page', () => {
    const steps = de.servicePages['website-fuer-handwerker'].sections?.find(s => s.ordered)?.list ?? [];
    expect(steps[0]).toContain('persönlich');
    expect(namesArea('de', steps[0])).toBe(true);
  });
});

describe('buildReferencesGraph', () => {
  const projects = [{ name: 'A', description: 'one' }, { name: 'B', description: 'two' }];

  it('gives a breadcrumb and a numbered list of the projects, and nothing about ratings', () => {
    const graph = buildReferencesGraph('en', 'referenzen', { name: 'Projects', projects });
    const nodes = (graph as { '@graph': Record<string, unknown>[] })['@graph'];
    expect(nodes.map(n => n['@type'])).toEqual(['BreadcrumbList', 'ItemList']);
    const list = nodes[1] as unknown as { itemListElement: { position: number; item: { name: string } }[] };
    expect(list.itemListElement.map(i => [i.position, i.item.name])).toEqual([[1, 'A'], [2, 'B']]);
    expect(JSON.stringify(graph)).not.toMatch(/review|rating|price/i);
  });

  it('refuses a page without a URL in that locale', () => {
    expect(() => buildReferencesGraph('en', 'blog', { name: 'x', projects })).toThrow(/no URL/);
  });
});

describe('structured data of softlyx.tr', () => {
  it('places the business in Turgutlu and serves the seven cities with a page of their own', () => {
    expect(BUSINESS_PLACE.tr.address).toEqual({
      '@type': 'PostalAddress', postalCode: '45400', addressLocality: 'Turgutlu', addressRegion: 'Manisa', addressCountry: 'TR',
    });
    expect(BUSINESS_PLACE.tr.areaServed).toEqual(Object.values(AREA_PLACES_TR).map(name => ({ '@type': 'City', name })));
    expect(BUSINESS_PLACE.tr.country).toBe('TR');
    expect(BUSINESS_PLACE.de.country).toBe('DE');
  });

  it('gives the Turkish solutions the addresses of their pages on softlyx.tr, in Turkish words', () => {
    const graph = buildSiteGraph('tr') as { '@graph': Record<string, unknown>[] };
    const service = graph['@graph'][0] as { description: string; hasOfferCatalog: Catalogue };
    expect(service.description).toBe(tr.meta.homeDesc);
    expect(service.hasOfferCatalog.name).toBe('Hizmetler');
    expect(service.hasOfferCatalog['@id']).toBe('https://softlyx.tr/#offers');
    expect(service.hasOfferCatalog.itemListElement.slice(0, 3).map(e => e.itemOffered.url)).toEqual([
      'https://softlyx.tr/talep-asistani/', 'https://softlyx.tr/ofis-asistani/', 'https://softlyx.tr/bilgi-asistani/',
    ]);
    expect(checkRule('dash', JSON.stringify(graph))).toEqual([]);
  });

  it('builds the graph of a Turkish city page in Turkish, with the Turkish home as first crumb', () => {
    const graph = buildAreaGraph('tr', 'manisa-web-tasarim', { name: 'Manisa', city: 'Manisa' }) as { '@graph': Record<string, unknown>[] };
    const [crumbs, , service] = graph['@graph'] as [
      { itemListElement: { name: string; item: string }[] }, unknown, { url: string; inLanguage: string; areaServed: unknown },
    ];
    expect(crumbs.itemListElement.map(c => [c.name, c.item])).toEqual([
      ['Ana sayfa', 'https://softlyx.tr/'],
      ['Manisa', 'https://softlyx.tr/manisa-web-tasarim/'],
    ]);
    expect(service.url).toBe('https://softlyx.tr/manisa-web-tasarim/');
    expect(service.inLanguage).toBe('tr');
    expect(service.areaServed).toEqual({ '@type': 'City', name: 'Manisa' });
  });
});

describe('no rating of the own company in the structured data', () => {
  it.each(['de', 'en', 'tr'] as const)('carries neither AggregateRating nor Review in the site graph in %s', lang => {
    expect(JSON.stringify(buildSiteGraph(lang))).not.toMatch(/AggregateRating|"Review"|ratingValue/);
  });
});
