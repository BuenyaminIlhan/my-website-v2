import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HomeSoftware } from './software';
import { LangService } from '../../../services/lang.service';
import { softwareDe } from '../../../i18n/sections/software.de';
import { softwareEn } from '../../../i18n/sections/software.en';
import { host } from '../../../../testing/fixture';

describe('HomeSoftware', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    const fixture = TestBed.createComponent(HomeSoftware);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', softwareDe, 'Software & Apps'],
    ['en', softwareEn, 'Software & Apps'],
  ] as const)('in %s', (lang, text, eyebrow) => {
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

    it('has no links, controls or inline styles', () => {
      expect(el.querySelectorAll('a, button, [tabindex]').length).toBe(0);
      expect(el.querySelectorAll('[style]').length).toBe(0);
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
