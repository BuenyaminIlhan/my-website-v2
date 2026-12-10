import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeContact, DIAL_TICKS } from './contact';
import { LangService } from '../../../services/lang.service';
import { SITE_CONFIG } from '../../../config/site.config';
import { contactDe } from '../../../i18n/sections/contact.de';
import { contactEn } from '../../../i18n/sections/contact.en';
import { host } from '../../../../testing/fixture';
import { namesOwner } from '../../../../testing/owner-name';

describe('HomeContact', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeContact);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', contactDe, 'Kontakt', '/'],
    ['en', contactEn, 'Contact', '/en'],
  ] as const)('in %s', (lang, text, eyebrow, path) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with eyebrow, one h2, no h1 and the anchor id', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`09 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      expect(el.querySelector('.sx-lead')?.textContent).toBe(text.lead);
      const section = el.querySelector('section');
      expect(section?.id).toBe('kontakt');
      expect(section?.classList.contains('sx-section')).toBe(true);
      expect(section?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('has both ids exactly once and the form inside the panel with the old id', () => {
      expect(el.querySelectorAll('#kontakt').length).toBe(1);
      expect(el.querySelectorAll('#contact').length).toBe(1);
      expect(el.querySelector('#contact app-contact-wizard')).not.toBeNull();
      expect(el.querySelectorAll('app-contact-wizard').length).toBe(1);
    });

    it('keeps the jump target still and reveals the form inside it', () => {
      // An element that still waits to be revealed sits lower than its final place:
      // a jump from another page measured that place and landed behind the header.
      expect(el.querySelector('#contact')?.hasAttribute('sxreveal')).toBe(false);
      expect(el.querySelector('#contact > app-contact-wizard')?.hasAttribute('sxreveal')).toBe(true);
    });

    it('points the first action at the form on this page', () => {
      const primary = el.querySelector<HTMLAnchorElement>('.sx-btn--solid');
      expect(primary?.textContent?.trim()).toBe(text.primary);
      expect(primary?.getAttribute('href')).toBe(`${path}#contact`);
      expect(primary?.querySelector('.sx-btn__arrow[aria-hidden="true"]')).not.toBeNull();
    });

    it('opens WhatsApp with the number and the encoded message in a new tab', () => {
      const link = el.querySelector<HTMLAnchorElement>('.sx-btn--line');
      expect(link?.textContent?.trim()).toBe(text.secondary);
      expect(link?.getAttribute('href'))
        .toBe(`https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(text.whatsappMessage)}`);
      expect(link?.getAttribute('href')).not.toContain(' ');
      expect(link?.getAttribute('target')).toBe('_blank');
      expect(link?.getAttribute('rel')).toBe('noopener');
    });

    it('draws a dial that assistive technology skips, with 120 ticks', () => {
      const dial = el.querySelector('svg.dial') as SVGElement;
      expect(dial.getAttribute('aria-hidden')).toBe('true');
      expect(dial.getAttribute('focusable')).toBe('false');
      expect(dial.querySelectorAll('.dial__ticks line').length).toBe(120);
      expect(dial.querySelectorAll('.dial__tick--major').length).toBe(12);
      expect(dial.querySelectorAll('.dial__tick--on').length).toBe(60);
      expect(dial?.querySelector('.dial__value')?.textContent).toBe(text.dial.value);
      expect(dial?.querySelector('.dial__unit')?.textContent).toBe(text.dial.unit);
      expect(dial.querySelectorAll('.dial__spin circle').length).toBe(1);
    });

    it('rotates every tick around the centre by three degrees more than the one before', () => {
      const lines = Array.from(el.querySelectorAll('.dial__ticks line'));
      expect(lines[0].getAttribute('transform')).toBe('rotate(0 200 200)');
      expect(lines[1].getAttribute('transform')).toBe('rotate(3 200 200)');
      expect(lines[119].getAttribute('transform')).toBe('rotate(357 200 200)');
      expect(lines[0].getAttribute('y1')).toBe('40');
      expect(lines[1].getAttribute('y1')).toBe('34');
    });

    it('keeps adjacent texts apart and the owner name and the address out', () => {
      // A real space between the number and the label, so plain text does not run them together.
      expect(el.querySelector('.sx-eyebrow')?.textContent?.trim()).toMatch(/^09\s+\S/);
      const blocks = Array.from(el.querySelectorAll('.contact__copy > *')).map(b => b.textContent?.trim());
      expect(blocks.every(Boolean)).toBe(true);
      expect(namesOwner(el.innerHTML)).toBe(false);
      expect(namesOwner(el.textContent ?? '')).toBe(false);
      expect(el.querySelector('a[href^="mailto:"]')).toBeNull();
    });

    it('has no inline styles in the section', () => {
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });
  });

  it('builds 120 distinct ticks, a long one at every tenth place', () => {
    expect(DIAL_TICKS.length).toBe(120);
    expect(new Set(DIAL_TICKS.map(t => t.angle)).size).toBe(120);
    expect(DIAL_TICKS.filter(t => t.major).map(t => t.angle)).toContain(30);
    expect(DIAL_TICKS[59].on).toBe(true);
    expect(DIAL_TICKS[60].on).toBe(false);
  });

  it('keeps the owner name out of both text files', () => {
    expect(namesOwner(JSON.stringify(contactDe))).toBe(false);
    expect(namesOwner(JSON.stringify(contactEn))).toBe(false);
  });

  it('has the German copy of the prototype', () => {
    expect(contactDe.heading).toBe('Erzählen Sie mir, wo es hakt.');
    expect(contactDe.lead).toBe('Dreißig Minuten, kostenlos. Danach wissen Sie, ob und wie ich Ihnen helfen kann.');
    expect(contactDe.whatsappMessage).toBe('Hallo, ich möchte gern mit Ihnen über meinen Betrieb sprechen.');
  });
});
