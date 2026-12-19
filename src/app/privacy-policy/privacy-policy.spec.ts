import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { PrivacyPolicy } from './privacy-policy';
import { LangService } from '../services/lang.service';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';

const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

const render = (lang: Lang): HTMLElement => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.inject(LangService).applyRoute(lang, 'privacy');
  const fixture = TestBed.createComponent(PrivacyPolicy);
  fixture.detectChanges();
  return host(fixture);
};

const paragraphAfter = (root: HTMLElement, heading: RegExp): string => {
  const h = [...root.querySelectorAll('h2, h3, h4')].find(el => heading.test(said(el)));
  return said(h?.nextElementSibling ?? null);
};

interface Expected {
  cookies: RegExp;
  cookieLast: string;
  form: RegExp;
  formList: string;
  other: RegExp[];
}

const CASES: [Lang, Expected][] = [
  ['de', {
    cookies: /Keine Cookies, kein Tracking/,
    cookieLast: 'Die Website legt auch sonst keine Daten im Speicher Ihres Browsers ab.',
    form: /Anfrage- und Kontaktformulare/,
    formList: 'Das betrifft: Name, E-Mail-Adresse, gewählte Projektart, Angaben zu Umfang und Zeitrahmen sowie Ihre Nachricht.',
    other: [/Hosting/, /Server-Log-Dateien/, /Speicherdauer/, /Kontakt per WhatsApp/],
  }],
  ['en', {
    cookies: /No cookies, no tracking/,
    cookieLast: 'The website does not store any other data in your browser either.',
    form: /Inquiry and contact forms/,
    formList: 'This includes: name, email address, selected project type, scope and timeline information and your message.',
    other: [/Hosting/, /Server log files/, /Storage period/, /Contact via WhatsApp/],
  }],
];

describe.each(CASES)('PrivacyPolicy (%s)', (lang, x) => {
  it('says the site stores nothing in the browser and never mentions localStorage', () => {
    const root = render(lang);
    expect(paragraphAfter(root, x.cookies).endsWith(x.cookieLast)).toBe(true);
    expect(said(root)).not.toMatch(/localStorage|local storage|lokalen Speicher/i);
  });

  it('lists scope and timeline in the form section, without budget or website check', () => {
    const root = render(lang);
    const para = paragraphAfter(root, x.form);
    expect(para).toContain(x.formList);
    expect(para).not.toMatch(/budget|website check|Website-Check/i);
  });

  it('has no section about showing the IP address', () => {
    const root = render(lang);
    const headings = [...root.querySelectorAll('h1, h2, h3, h4')].map(said).join(' | ');
    expect(headings).not.toMatch(/IP/);
    expect(said(root)).not.toMatch(/IP-Adresse auf der Startseite|IP address on the home page|öffentliche IP|public IP/);
  });

  it('keeps one h1 and the other sections', () => {
    const root = render(lang);
    expect(root.querySelectorAll('h1').length).toBe(1);
    const headings = [...root.querySelectorAll('h2, h3')].map(said);
    for (const re of x.other) expect(headings.some(h => re.test(h))).toBe(true);
  });
});

describe('PrivacyPolicy: controller and authority', () => {
  it.each(['de', 'en'] as const)('names the controller in Siegburg and the authority LDI NRW (%s)', (lang) => {
    const root = render(lang);
    expect(said(root)).toContain('Beethovenstr. 13');
    expect(said(root)).toContain('53721 Siegburg');
    expect(said(root)).toContain('LDI NRW');
  });
});
