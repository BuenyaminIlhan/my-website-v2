import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HomeSafety } from './safety';
import { LangService } from '../../../services/lang.service';
import { safetyDe } from '../../../i18n/sections/safety.de';
import { safetyEn } from '../../../i18n/sections/safety.en';
import { host } from '../../../../testing/fixture';

describe('HomeSafety', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    const fixture = TestBed.createComponent(HomeSafety);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', safetyDe, 'Sicherheit'],
    ['en', safetyEn, 'Security'],
  ] as const)('in %s', (lang, text, eyebrow) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2, no h1 and no id on the section', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`05 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = el.querySelector('section');
      expect(section?.hasAttribute('id')).toBe(false);
      expect(section?.classList.contains('sx-section')).toBe(true);
      expect(section?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('shows the closing paragraph', () => {
      expect(el.querySelector('.safe__closing')?.textContent).toBe(text.closing);
    });

    it('lists three statements with a hidden icon, h3 and paragraph', () => {
      const items = Array.from(el.querySelectorAll('ul.safe__list > li'));
      expect(items.length).toBe(3);
      items.forEach((li, i) => {
        expect(li.querySelectorAll('svg[aria-hidden="true"]').length).toBe(1);
        expect(li.querySelector('svg')?.children.length).toBeGreaterThan(0);
        expect(li.querySelector('h3')?.textContent).toBe(text.statements[i].title);
        expect(li.querySelector('.safe__body')?.textContent).toBe(text.statements[i].body);
        expect(li.textContent?.replace(/\s+/g, ' ').trim())
          .toBe(`${text.statements[i].title} ${text.statements[i].body}`);
      });
    });

    it('has no controls and no inline styles', () => {
      expect(el.querySelectorAll('a, button, [tabindex]').length).toBe(0);
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });
  });

  it('has the German headings of the prototype', () => {
    expect(safetyDe.statements.map(s => s.title)).toEqual([
      'Nichts geht ohne Ihr Okay raus',
      'Alles schriftlich',
      'Ehrlich gekennzeichnet',
    ]);
  });
});
