import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { AreaPage, AreaPageText, displayPhone } from './area-page';
import { LangService } from '../services/lang.service';
import { SITE_CONFIG } from '../config/site.config';
import { routes } from '../app.routes';
import { AREA_PAGE_KEYS, AREA_PAGE_KEYS_TR, AreaPageKey, AreaPageKeyTr, absoluteUrl, slugFor } from '../i18n/route-map';
import { areaPagesTr } from '../i18n/sections/area-pages.tr';
import { AREA_PLACES_TR } from '../i18n/sections/area-places.tr';
import { contactTr } from '../i18n/sections/contact.tr';
import { questionsTr } from '../i18n/sections/questions.tr';
import { digitalCheckTr } from '../i18n/sections/digital-check.tr';
import { deskSwitchTr } from '../i18n/sections/desk-switch.tr';
import { AREA_CONTACT, areaLangOf } from './area-contact';
import { Lang } from '../i18n/translations';
import { areaContactDe, areaPagesDe } from '../i18n/sections/area-pages.de';
import { AREA_PLACES_DE } from '../i18n/sections/area-places.de';
import { host } from '../../testing/fixture';

/** Text of an element with runs of white space folded, as a reader would hear it. */
const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every paragraph of a page as plain text, links included. */
const paragraphsOf = (t: AreaPageText): string[] =>
  t.sections.flatMap(s => s.paragraphs.map(p => p.map(part => (typeof part === 'string' ? part : part.text)).join('')));

/** Everything a visitor reads on the page, for counting words. */
const wordsOf = (t: AreaPageText): number =>
  [t.head.title, t.head.lead, ...t.sections.map(s => s.heading), ...paragraphsOf(t), t.questions.heading,
    ...t.questions.items.flatMap(q => [q.question, q.answer])]
    .join(' ').split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length;

describe('AreaPage', () => {
  let fixture: ComponentFixture<AreaPage>;

  const render = (key: AreaPageKey | AreaPageKeyTr, lang: Lang = 'de'): HTMLElement => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ActivatedRoute, useValue: { snapshot: { data: { pageKey: key } } } }],
    });
    TestBed.inject(LangService).applyRoute(lang, key);
    fixture = TestBed.createComponent(AreaPage);
    fixture.detectChanges();
    return host(fixture);
  };

  beforeEach(() => {
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(el => el.remove());
    document.getElementById('page-jsonld')?.remove();
  });

  it('has the four places of the brief, each at its own German address and nowhere else', () => {
    expect(AREA_PAGE_KEYS.map(key => slugFor(key, 'de'))).toEqual([
      'software-handwerk-siegburg', 'software-handwerk-bonn', 'software-handwerk-koeln', 'software-handwerk-sankt-augustin',
    ]);
    for (const key of AREA_PAGE_KEYS) expect(slugFor(key, 'en')).toBeUndefined();
    const german = routes.filter(r => AREA_PAGE_KEYS.includes(r.path as AreaPageKey));
    expect(german.map(r => r.data?.['pageKey'] as AreaPageKey)).toEqual([...AREA_PAGE_KEYS]);
    const english = routes.find(r => r.path === 'en')?.children ?? [];
    expect(english.some(r => AREA_PAGE_KEYS.includes(r.data?.['pageKey'] as AreaPageKey))).toBe(false);
  });

  it('writes the phone number as people read it', () => {
    expect(displayPhone('491732856136')).toBe('+49 173 2856136');
  });

  describe.each(AREA_PAGE_KEYS.map(key => [AREA_PLACES_DE[key], key] as const))('for %s', (city, key) => {
    const t = areaPagesDe[key];
    let el: HTMLElement;
    beforeEach(() => { el = render(key); });

    it('names the place in title, description and the one h1, within the lengths Google shows', () => {
      expect(t.city).toBe(city);
      expect(t.head.title).toBe(`Software für Handwerksbetriebe in ${city}`);
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(said(el.querySelector('h1'))).toBe(t.head.title);
      expect(TestBed.inject(Title).getTitle()).toBe(t.metaTitle);
      expect(TestBed.inject(Meta).getTag('name="description"')?.content).toBe(t.metaDescription);
      expect(t.metaTitle).toContain(city);
      expect(t.metaDescription).toContain(city);
      expect([...t.metaTitle].length).toBeLessThanOrEqual(65);
      expect([...t.metaDescription].length).toBeLessThanOrEqual(160);
    });

    it('is a German page only: canonical to itself, no other language as alternate', () => {
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(absoluteUrl(key));
      const alternates = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'))
        .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]);
      expect(alternates).toEqual([['de', absoluteUrl(key)], ['x-default', absoluteUrl(key)]]);
    });

    it('carries 400 to 600 words of its own text and three questions', () => {
      const words = wordsOf(t);
      expect(words).toBeGreaterThanOrEqual(400);
      expect(words).toBeLessThanOrEqual(600);
      expect(t.questions.items.length).toBe(3);
      expect(el.querySelectorAll('details.sp-q').length).toBe(3);
    });

    it('shares no paragraph, question or answer with another place', () => {
      const others = AREA_PAGE_KEYS.filter(other => other !== key).flatMap(other => {
        const o = areaPagesDe[other];
        return [...paragraphsOf(o), o.head.lead, ...o.questions.items.flatMap(q => [q.question, q.answer])];
      });
      for (const piece of [...paragraphsOf(t), t.head.lead, ...t.questions.items.flatMap(q => [q.question, q.answer])]) {
        expect(others).not.toContain(piece);
      }
    });

    it('links the digital check as the action and the pages the brief names in the text', () => {
      const hrefs = Array.from(el.querySelectorAll('a')).map(a => a.getAttribute('href'));
      expect(hrefs.filter(h => h === '/digital-check')).toHaveLength(2);
      expect(said(el.querySelector('a.sx-btn--solid'))).toContain(areaContactDe.cta);
      expect(hrefs).toEqual(expect.arrayContaining(['/software-und-apps', '/website-fuer-handwerker', '/referenzen']));
    });

    it('offers phone and mail from the site config, and no street address', () => {
      const phone = el.querySelector<HTMLAnchorElement>('a[href^="tel:"]');
      expect(phone?.getAttribute('href')).toBe(`tel:+${SITE_CONFIG.phoneNumber}`);
      expect(said(phone)).toBe('+49 173 2856136');
      expect(el.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(`mailto:${SITE_CONFIG.email}`);
      expect(said(el)).not.toMatch(/Beethoven|str(aße|\.)\s*\d/i);
    });

    it('names only the references the owner released, and no amount of money', () => {
      expect(said(el)).not.toMatch(/Mohallik/i);
      // The text rule for currencies is off for this file because of the name Euro Kurier.
      expect(said(el).replaceAll('Euro Kurier', '')).not.toMatch(/€|\bEuro\b|\bEUR\b/);
    });

    it('describes the business and the offer for this place to search engines', () => {
      const graph = JSON.parse(document.getElementById('page-jsonld')?.textContent ?? '{}') as { '@graph': Record<string, unknown>[] };
      const types = graph['@graph'].map(n => n['@type']);
      expect(types).toEqual(['BreadcrumbList', 'ProfessionalService', 'Service']);
      expect(graph['@graph'][2]['areaServed']).toEqual({ '@type': 'City', name: city });
      expect(JSON.stringify(graph)).not.toContain('streetAddress');
    });
  });

  it('has the seven Turkish city pages, each at its own Turkish address and in no other language', () => {
    expect(AREA_PAGE_KEYS_TR).toEqual(Object.keys(AREA_PLACES_TR));
    expect(Object.keys(areaPagesTr).sort()).toEqual([...AREA_PAGE_KEYS_TR].sort());
    for (const key of AREA_PAGE_KEYS_TR) {
      expect(slugFor(key, 'tr')).toBe(key);
      expect(slugFor(key, 'de')).toBeUndefined();
      expect(slugFor(key, 'en')).toBeUndefined();
    }
  });

  it('puts the Turkish contact block together from approved Turkish texts, word for word', () => {
    expect(AREA_CONTACT.tr).toEqual({
      heading: contactTr.heading,
      lead: contactTr.lead,
      cta: digitalCheckTr.name,
      phoneLabel: deskSwitchTr.notes.find(note => note.icon === 'phone')?.source,
      mailLabel: deskSwitchTr.notes.find(note => note.icon === 'mail')?.source,
      questionsEyebrow: questionsTr.eyebrow,
    });
    expect(AREA_CONTACT.de).toBe(areaContactDe);
    expect([areaLangOf('tr'), areaLangOf('de'), areaLangOf('en')]).toEqual(['tr', 'de', 'de']);
  });

  describe.each(AREA_PAGE_KEYS_TR.map(key => [AREA_PLACES_TR[key], key] as const))('for %s on softlyx.tr', (city, key) => {
    const t = areaPagesTr[key];
    let el: HTMLElement;
    beforeEach(() => { el = render(key, 'tr'); });

    it('shows the Turkish texts of the place under the one h1', () => {
      expect(t.city).toBe(city);
      expect(el.querySelectorAll('h1').length).toBe(1);
      expect(said(el.querySelector('h1'))).toBe(t.head.title);
      expect(TestBed.inject(Title).getTitle()).toBe(t.metaTitle);
      expect(said(el.querySelector('#h-area-contact'))).toBe(contactTr.heading);
      expect(said(el.querySelector('#h-area-questions'))).toBe(t.questions.heading);
    });

    it('is a Turkish page only: its one alternate and x-default on softlyx.tr', () => {
      const alternates = Array.from(document.querySelectorAll('link[rel="alternate"][hreflang]'))
        .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]);
      const own = `https://softlyx.tr/${key}/`;
      expect(alternates).toEqual([['tr', own], ['x-default', own]]);
    });

    it('links the Turkish pages, the Dijital Check-up as the action', () => {
      const hrefs = Array.from(el.querySelectorAll('a')).map(a => a.getAttribute('href'));
      expect(hrefs.filter(h => h === '/dijital-check-up')).toHaveLength(2);
      expect(said(el.querySelector('a.sx-btn--solid'))).toContain('Dijital Check-up');
      expect(hrefs.some(h => /^\/(digital-check|software-und-apps|referenzen|en\/)/.test(h ?? ''))).toBe(false);
    });

    it('describes the offer for this place to search engines in Turkish', () => {
      const graph = JSON.parse(document.getElementById('page-jsonld')?.textContent ?? '{}') as { '@graph': Record<string, unknown>[] };
      expect(graph['@graph'][2]['inLanguage']).toBe('tr');
      expect(graph['@graph'][2]['areaServed']).toEqual({ '@type': 'City', name: city });
    });
  });
});
