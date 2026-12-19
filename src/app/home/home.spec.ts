import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { Home } from './home';
import { LangService } from '../services/lang.service';
import { routes } from '../app.routes';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { host } from '../../testing/fixture';
import { checkRule } from '../../testing/text-rules';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let document: Document;

  const robots = () => document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content;

  beforeEach(async () => {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
    await TestBed.compileComponents();
    document = TestBed.inject(DOCUMENT);
    const canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
    TestBed.inject(LangService).applyRoute('de', 'home');
    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    // The sections below the hero sit in @defer blocks; let them render.
    await fixture.whenStable();
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"], meta').forEach(el => el.remove());
  });

  it('renders the hero and its single h1, and none of the old sections', () => {
    const el = host(fixture);
    expect(el.querySelector('app-hero, app-offerings, app-faq, app-contact')).toBeNull();
    expect(el.querySelector('app-home-hero section#top')).not.toBeNull();
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts the references strip directly after the hero', () => {
    const hero = host(fixture).querySelector('app-home-hero');
    expect(hero?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-references-strip');
  });

  it('mounts the desk switch between the references strip and the solutions', () => {
    const desk = host(fixture).querySelector('app-home-desk-switch');
    expect(desk?.querySelector('section#ablauf')).not.toBeNull();
    expect(desk?.previousElementSibling?.tagName.toLowerCase()).toBe('app-home-references-strip');
    expect(desk?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-solutions');
  });

  it('mounts the solutions section with both jump targets', () => {
    const el = host(fixture);
    expect(el.querySelector('app-home-solutions section#loesungen')).not.toBeNull();
    expect(el.querySelectorAll('#offers').length).toBe(1);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts the savings example between the solutions and the first steps', () => {
    const el = host(fixture);
    const calc = el.querySelector('app-home-savings-calc');
    expect(calc?.previousElementSibling?.tagName.toLowerCase()).toBe('app-home-solutions');
    expect(calc?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-first-steps');
    expect(calc?.querySelectorAll('input[type="range"]').length).toBe(2);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts the first steps after the savings example, as a list of four, as on the sub-pages', () => {
    const el = host(fixture);
    const calc = el.querySelector('app-home-savings-calc');
    expect(calc?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-first-steps');
    expect(el.querySelectorAll('section#weg').length).toBe(1);
    expect(el.querySelectorAll('section#weg ol.steps > li').length).toBe(4);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts the safety section after the first steps, without an id', () => {
    const el = host(fixture);
    const steps = el.querySelector('app-home-first-steps');
    expect(steps?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-safety');
    expect(el.querySelectorAll('app-home-safety li').length).toBe(3);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts software, about and questions after the safety section, in that order', () => {
    const el = host(fixture);
    const safety = el.querySelector('app-home-safety');
    const software = safety?.nextElementSibling;
    const about = software?.nextElementSibling;
    const questions = about?.nextElementSibling;
    expect(software?.tagName.toLowerCase()).toBe('app-home-software');
    expect(about?.tagName.toLowerCase()).toBe('app-home-about');
    expect(questions?.tagName.toLowerCase()).toBe('app-home-questions');
    expect(el.querySelectorAll('section#software').length).toBe(1);
    expect(el.querySelectorAll('section#faq details').length).toBe(5);
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('mounts the contact section last, after the questions, with the form inside it', () => {
    const el = host(fixture);
    const contact = el.querySelector('app-home-questions')?.nextElementSibling;
    expect(contact?.tagName.toLowerCase()).toBe('app-home-contact');
    expect(contact?.nextElementSibling).toBeNull();
    expect(el.querySelectorAll('section#kontakt').length).toBe(1);
    expect(el.querySelectorAll('#contact').length).toBe(1);
    expect(el.querySelector('#contact app-contact-wizard')).not.toBeNull();
    expect(el.querySelectorAll('h1').length).toBe(1);
  });

  it('is open to search engines and points the canonical at the site root', () => {
    expect(robots()).toBeUndefined();
    expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href)
      .toBe('https://softlyx.de/');
  });

  it('lists the home pages of all three languages, the Turkish one on softlyx.tr', () => {
    const alternates = Array.from(document.head.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]'))
      .map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]);
    expect(alternates).toEqual([
      ['de', 'https://softlyx.de/'],
      ['en', 'https://softlyx.de/en/'],
      ['tr', 'https://softlyx.tr/'],
      ['x-default', 'https://softlyx.de/'],
    ]);
  });

  it('sets the home title and description and carries the site graph without questions', () => {
    expect(document.title).toBe(de.meta.homeTitle);
    expect(document.head.querySelector<HTMLMetaElement>('meta[name="description"]')?.content).toBe(de.meta.homeDesc);
    const jsonLd = document.getElementById('page-jsonld')?.textContent ?? '';
    expect(jsonLd).toContain('"ProfessionalService"');
    expect(jsonLd).not.toContain('FAQPage');
  });

  it.each([['de', de], ['en', en]] as const)('describes the new offer in %s, in the plain voice of the site', (_, t) => {
    expect(t.meta.homeTitle).toMatch(/^Software\b.* \| Softlyx$/);
    for (const text of [t.meta.homeTitle, t.meta.homeDesc]) {
      for (const rule of ['dash', 'currency', 'ki', 'owner'] as const) expect(checkRule(rule, text), text).toEqual([]);
    }
    expect(t.meta.homeDesc).toContain('Siegburg');
  });

  it('targets local search for craft businesses in German, within the lengths Google shows', () => {
    // Wording fixed by the owner's SEO brief of 2026-12-18 (step 2); the English page keeps its own.
    expect(de.meta.homeTitle).toBe('Software für Handwerksbetriebe in Siegburg, Bonn & Köln | Softlyx');
    expect(de.meta.homeDesc).toBe(
      'Softlyx aus Siegburg entwickelt Software, Apps und Websites für Handwerksbetriebe im Rhein-Sieg-Kreis, ' +
      'in Bonn und Köln. Jetzt Digital-Check anfragen.',
    );
    expect([...de.meta.homeTitle].length).toBeLessThanOrEqual(65);
    expect([...de.meta.homeDesc].length).toBeLessThanOrEqual(160);
  });

  it('lets the language switch move between the two home pages', () => {
    const lang = TestBed.inject(LangService);

    expect(lang.pathIn('en')).toBe('/en');
    lang.applyRoute('en', 'home');
    expect(lang.pathIn('de')).toBe('/');
  });
});

/**
 * Service pages, guide articles and the 404 page link to the home page with #contact
 * and #offers; the header and the hero use #kontakt. Each must exist exactly once.
 */
describe('Home jump targets', () => {
  it.each(['de', 'en'] as const)('has contact, offers and kontakt exactly once in %s', async lang => {
    TestBed.configureTestingModule({ imports: [Home], providers: [provideRouter([])] });
    await TestBed.compileComponents();
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    await fixture.whenStable();
    const el = host(fixture);
    for (const id of ['contact', 'offers', 'kontakt']) {
      expect(el.querySelectorAll(`[id="${id}"]`).length, id).toBe(1);
    }
  });
});

describe('home routes', () => {
  const homeRoutes = () => [
    routes.find(r => r.path === ''),
    routes.find(r => r.path === 'en')?.children?.find(r => r.path === ''),
  ];

  it('exist in German and English with the language guard, and load the home page lazily', async () => {
    const [deRoute, enRoute] = homeRoutes();
    expect(deRoute?.data).toMatchObject({ lang: 'de', pageKey: 'home' });
    expect(enRoute?.data).toMatchObject({ lang: 'en', pageKey: 'home' });
    for (const route of [deRoute, enRoute]) {
      expect(route?.canActivate?.length).toBe(1);
      expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(Home);
    }
  });

  it('leave no preview address behind', () => {
    const paths = [...routes, ...(routes.find(r => r.path === 'en')?.children ?? [])].map(r => r.path);
    expect(paths.some(p => p?.includes('vorschau'))).toBe(false);
  });
});
