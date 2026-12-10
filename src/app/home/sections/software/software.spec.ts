import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeSoftware } from './software';
import { SOFTWARE_PAGE_KEY, urlPathFor } from '../../../i18n/route-map';
import { LangService } from '../../../services/lang.service';
import { softwareDe } from '../../../i18n/sections/software.de';
import { softwareEn } from '../../../i18n/sections/software.en';
import { host } from '../../../../testing/fixture';

describe('HomeSoftware', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeSoftware);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', softwareDe, 'Software & Apps', '/software-und-apps'],
    ['en', softwareEn, 'Software & apps', '/en/software-and-apps'],
  ] as const)('in %s', (lang, text, eyebrow, page) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2, no h1 and the anchor id', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`06 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = el.querySelector('section');
      expect(section?.id).toBe('software');
      expect(section?.classList.contains('sx-section')).toBe(true);
      expect(section?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('lists three cards with a hidden drawing, h3 and one sentence', () => {
      const items = Array.from(el.querySelectorAll('ul.soft > li'));
      expect(items.length).toBe(3);
      items.forEach((li, i) => {
        const svg = li.querySelector('svg');
        expect(svg?.getAttribute('aria-hidden')).toBe('true');
        expect(svg?.getAttribute('focusable')).toBe('false');
        expect(svg?.querySelectorAll('.s').length).toBeGreaterThan(0);
        expect(svg?.querySelectorAll('.a').length).toBeGreaterThan(0);
        expect(li.querySelectorAll('h3').length).toBe(1);
        expect(li.querySelector('h3')?.textContent).toBe(text.cards[i].title);
        expect(li.querySelector('p')?.textContent).toBe(text.cards[i].body);
        expect(li.textContent?.replace(/\s+/g, ' ').trim())
          .toBe(`${text.cards[i].title} ${text.cards[i].body}`);
      });
    });

    it('leaves the cards without controls and has no inline styles', () => {
      expect(el.querySelectorAll('ul.soft a, ul.soft button, [tabindex]').length).toBe(0);
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });

    it('links to the page about software and apps under the cards, from the route map', () => {
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('section#software a'));
      expect(links.length).toBe(1);
      expect(links[0].getAttribute('href')).toBe(page);
      expect(links[0].getAttribute('href')).toBe('/' + urlPathFor(SOFTWARE_PAGE_KEY, lang));
      expect(links[0].textContent?.trim()).toBe(text.link);
      expect(links[0].classList.contains('sx-link')).toBe(true);
      expect(links[0].closest('p')?.previousElementSibling?.matches('ul.soft')).toBe(true);
    });
  });

  it('has the German titles of the prototype', () => {
    expect(softwareDe.cards.map(c => c.title)).toEqual([
      'Web-Apps',
      'Apps für iPhone und Android',
      'Websites',
    ]);
    expect(softwareDe.heading).toBe('Fehlt das passende Werkzeug, baut Softlyx es.');
  });
});
