import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { CHECK_CONTACT, CheckContact, CheckHandoff, handoffMessage, mailLink, whatsappLink } from './check-handoff';
import { CheckFlow } from '../check-flow';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { SITE_CONFIG } from '../../config/site.config';
import { LangService } from '../../services/lang.service';
import { checkHandoffDe } from '../../i18n/sections/check-handoff.de';
import { checkHandoffEn, CheckHandoffText } from '../../i18n/sections/check-handoff.en';
import { host } from '../../../testing/fixture';

const CONTACT: CheckContact = { whatsappNumber: '491700000000', email: 'hallo@example.test' };

describe('CheckHandoff', () => {
  let fixture: ComponentFixture<CheckHandoff>;
  let el: HTMLElement;

  const render = (lang: 'de' | 'en', raw: string | null, contact: CheckContact = CONTACT, platform?: string) => {
    TestBed.configureTestingModule({
      providers: [
        CheckFlow,
        { provide: REDUCED_MOTION, useValue: () => true },
        { provide: CHECK_CONTACT, useValue: contact },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    if (raw !== null) TestBed.inject(CheckFlow).start(raw);
    fixture = TestBed.createComponent(CheckHandoff);
    TestBed.tick();
    el = host(fixture);
  };
  const message = () => el.querySelector('.handoff__message')?.textContent ?? '';
  const feedback = () => el.querySelector('[aria-live]')?.textContent ?? '';
  const link = (label: string) =>
    Array.from(el.querySelectorAll('a')).find((a) => a.textContent?.includes(label)) as HTMLAnchorElement;
  const waParams = (a: HTMLAnchorElement) => new URL(a.href);
  const mailParams = (a: HTMLAnchorElement) => new URL(a.href.replace('mailto:', 'http://x/'));
  const copyButton = () => el.querySelector('button') as HTMLButtonElement;
  const press = async () => {
    copyButton().click();
    await vi.advanceTimersByTimeAsync(0);
    TestBed.tick();
  };

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  describe.each([
    ['de', checkHandoffDe, 'meinen Betrieb'],
    ['en', checkHandoffEn, 'my business'],
  ] as const)('content in %s', (lang, t: CheckHandoffText, business) => {
    it('shows eyebrow, heading, lead, label and the button texts', () => {
      render(lang, '');
      expect(el.querySelector('.sx-eyebrow')?.textContent?.trim()).toBe(t.eyebrow);
      expect(el.querySelector('h3')?.textContent?.trim()).toBe(t.heading);
      expect(el.querySelector('.handoff__lead')?.textContent?.trim()).toBe(t.lead);
      expect(el.querySelector('.handoff__label')?.textContent?.trim()).toBe(t.messageLabel);
      expect(link(t.whatsapp)).toBeTruthy();
      expect(link(t.email)).toBeTruthy();
      expect(copyButton().textContent?.trim()).toBe(t.copy);
    });

    it('names the entered host for a site input', () => {
      render(lang, 'Beispiel-Betrieb.de/start');
      expect(message()).toBe(t.messageWithSite.replace('{host}', 'beispiel-betrieb.de'));
    });

    it('speaks of the business for the example and for a description, without the free text', () => {
      render(lang, '');
      expect(message()).toBe(t.messageWithoutSite);
      expect(message()).toContain(business);
      TestBed.resetTestingModule();
      render(lang, 'Wir sind ein Malerbetrieb in Siegburg');
      expect(message()).toBe(t.messageWithoutSite);
      const all = [message(), ...Array.from(el.querySelectorAll('a')).map((a) => decodeURIComponent(a.href))].join(' ');
      expect(all).not.toContain('Malerbetrieb');
      expect(all).not.toContain('Siegburg');
    });

    it('contains no measured value and no claim of a test', () => {
      render(lang, 'beispiel.de');
      const all = JSON.stringify(t) + message() + el.textContent;
      for (const bad of ['54', '91', '77', 'prüfen lassen']) expect(all).not.toContain(bad);
    });
  });

  it('handoffMessage treats a host with a dollar sign as plain text', () => {
    expect(handoffMessage(checkHandoffDe, { kind: 'site', site: "a$&b.de" })).toContain('a$&b.de');
    expect(handoffMessage(checkHandoffDe, null)).toBe(checkHandoffDe.messageWithoutSite);
  });

  describe('links', () => {
    beforeEach(() => render('de', 'müller-bäder.de'));

    it('builds the WhatsApp link from the number and the encoded message', () => {
      const a = link(checkHandoffDe.whatsapp);
      expect(a.href.startsWith(`https://wa.me/${CONTACT.whatsappNumber}?text=`)).toBe(true);
      expect(waParams(a).searchParams.get('text')).toBe(message());
      expect(message()).toContain('müller-bäder.de');
      expect(a.getAttribute('target')).toBe('_blank');
      expect(a.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('builds the mailto link with address, subject and body', () => {
      const a = link(checkHandoffDe.email);
      expect(a.getAttribute('href')?.startsWith(`mailto:${CONTACT.email}?subject=`)).toBe(true);
      const params = mailParams(a).searchParams;
      expect(params.get('subject')).toBe(checkHandoffDe.mailSubject);
      expect(params.get('body')).toBe(message());
    });

    it('keeps special characters intact in both links', () => {
      // A parsed host cannot hold these characters, so the encoders are tested directly.
      const tricky = handoffMessage(checkHandoffDe, { kind: 'site', site: 'a&b#c?d+e%f-äöü.de' });
      expect(tricky).toContain('a&b#c?d+e%f-äöü.de');
      const wa = new URL(whatsappLink('491700000000', tricky));
      expect(wa.searchParams.get('text')).toBe(tricky);
      expect(wa.hash).toBe('');
      const mail = new URL(mailLink('x@example.test', 'Betreff & mehr', tricky).replace('mailto:', 'http://x/'));
      expect(mail.searchParams.get('body')).toBe(tricky);
      expect(mail.searchParams.get('subject')).toBe('Betreff & mehr');
    });

    it('uses the configured contact by default', () => {
      expect(TestBed.inject(CHECK_CONTACT)).toEqual(CONTACT);
      TestBed.resetTestingModule();
      expect(TestBed.inject(CHECK_CONTACT)).toEqual({
        whatsappNumber: SITE_CONFIG.whatsappNumber,
        email: SITE_CONFIG.email,
      });
    });
  });

  it('shows no WhatsApp button without a number, but still the mail link', () => {
    render('de', '', { ...CONTACT, whatsappNumber: '' });
    expect(link(checkHandoffDe.whatsapp)).toBeUndefined();
    expect(el.querySelector('a[href*="wa.me"]')).toBeNull();
    expect(link(checkHandoffDe.email)).toBeTruthy();
  });

  describe('copying', () => {
    beforeEach(() => render('de', 'beispiel.de'));

    it('has an empty live region from the start', () => {
      const region = el.querySelector('[aria-live]');
      expect(region?.getAttribute('aria-live')).toBe('polite');
      expect(region?.textContent?.trim()).toBe('');
    });

    it('copies the message and says so', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal('navigator', { clipboard: { writeText } });
      await press();
      expect(writeText).toHaveBeenCalledWith(message());
      expect(feedback()).toBe(checkHandoffDe.copied);
    });

    it('puts a new node into the live region when the same feedback comes again', async () => {
      vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
      const region = () => el.querySelector('[aria-live]') as HTMLElement;
      await press();
      const first = region().firstElementChild;
      expect(first?.textContent?.trim()).toBe(checkHandoffDe.copied);
      await press();
      const second = region().firstElementChild;
      expect(second).not.toBe(first);
      expect(second?.textContent?.trim()).toBe(checkHandoffDe.copied);
      expect(region().children).toHaveLength(1);
    });

    it('selects the text and says so when the clipboard refuses', async () => {
      vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } });
      await press();
      expect(feedback()).toBe(checkHandoffDe.copyFailed);
      expect(window.getSelection()?.toString()).toBe(message());
    });

    it('selects the text and says so when there is no clipboard', async () => {
      vi.stubGlobal('navigator', {});
      await press();
      expect(feedback()).toBe(checkHandoffDe.copyFailed);
      expect(window.getSelection()?.toString()).toBe(message());
    });
  });

  describe('structure', () => {
    beforeEach(() => render('en', ''));

    it('has one h3 and no other heading', () => {
      const headings = Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      expect(headings.map((h) => h.tagName)).toEqual(['H3']);
    });

    it('has real controls, hidden icons and no inline styles', () => {
      expect(el.querySelectorAll('a').length).toBe(2);
      expect(copyButton().type).toBe('button');
      expect(el.querySelectorAll('svg[aria-hidden="true"]').length).toBe(2);
      expect(el.querySelector('[style]')).toBeNull();
    });

    it('keeps real spaces between the text parts', () => {
      const text = el.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      expect(text).toContain(`${checkHandoffEn.eyebrow} ${checkHandoffEn.heading} ${checkHandoffEn.lead}`);
      expect(text).toContain(checkHandoffEn.whatsapp);
      expect(text).toMatch(/Message me on WhatsApp\s?Send me an email/);
    });
  });

  it('renders on the server without touching the clipboard or the selection', () => {
    render('de', 'beispiel.de', CONTACT, 'server');
    expect(message()).toContain('beispiel.de');
    expect(feedback().trim()).toBe('');
  });
});
