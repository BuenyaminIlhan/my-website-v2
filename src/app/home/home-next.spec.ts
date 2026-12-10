import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { DOCUMENT } from '@angular/common';
import { HomeNext } from './home-next';
import { LangService } from '../services/lang.service';
import { routes } from '../app.routes';
import { host } from '../../testing/fixture';

describe('HomeNext', () => {
  let fixture: ComponentFixture<HomeNext>;
  let document: Document;

  const robots = () => document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    document = TestBed.inject(DOCUMENT);
    const canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
    TestBed.inject(LangService).applyRoute('de', 'vorschau');
    fixture = TestBed.createComponent(HomeNext);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"], meta').forEach(el => el.remove());
  });

  it('renders the marked container with the hero and its single h1', () => {
    const el = host(fixture);
    expect(el.querySelector('[data-preview="home-next"]')).not.toBeNull();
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

  it('mounts the first steps after the savings example, as a list of three', () => {
    const el = host(fixture);
    const calc = el.querySelector('app-home-savings-calc');
    expect(calc?.nextElementSibling?.tagName.toLowerCase()).toBe('app-home-first-steps');
    expect(el.querySelectorAll('section#weg').length).toBe(1);
    expect(el.querySelectorAll('section#weg ol.steps > li').length).toBe(3);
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

  it('closes the page to search engines and points the canonical at its own address', () => {
    expect(robots()).toBe('noindex, nofollow');
    expect(document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href)
      .toBe('https://softlyx.de/vorschau/');
  });

  it('lets the language switch move between the two preview addresses', () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const lang = TestBed.inject(LangService);

    lang.switchTo('en');
    expect(navigate).toHaveBeenLastCalledWith('/en/vorschau');
    lang.applyRoute('en', 'vorschau');
    lang.switchTo('de');
    expect(navigate).toHaveBeenLastCalledWith('/vorschau');
  });
});

describe('preview routes', () => {
  const previewRoutes = () => [
    routes.find(r => r.path === 'vorschau'),
    routes.find(r => r.path === 'en')?.children?.find(r => r.path === 'vorschau'),
  ];

  it('exist in German and English with the language guard, and load HomeNext lazily', async () => {
    const [de, en] = previewRoutes();
    expect(de?.data).toMatchObject({ lang: 'de', pageKey: 'vorschau' });
    expect(en?.data).toMatchObject({ lang: 'en', pageKey: 'vorschau' });
    for (const route of [de, en]) {
      expect(route?.canActivate?.length).toBe(1);
      expect(await (route?.loadComponent as () => Promise<unknown>)()).toBe(HomeNext);
    }
  });
});
