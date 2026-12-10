import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HomeQuestions } from './questions';
import { LangService } from '../../../services/lang.service';
import { questionsDe } from '../../../i18n/sections/questions.de';
import { questionsEn } from '../../../i18n/sections/questions.en';
import { host } from '../../../../testing/fixture';

describe('HomeQuestions', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    const fixture = TestBed.createComponent(HomeQuestions);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', questionsDe, 'Fragen'],
    ['en', questionsEn, 'Questions'],
  ] as const)('in %s', (lang, text, eyebrow) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2, no h1 and the anchor id', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`08 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = el.querySelector('section');
      expect(section?.id).toBe('faq');
      expect(section?.classList.contains('sx-section')).toBe(true);
      expect(section?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('builds five details, the first one open, each question an h3 in its summary', () => {
      const details = Array.from(el.querySelectorAll('details'));
      expect(details.length).toBe(5);
      expect(details.map(d => d.hasAttribute('open'))).toEqual([true, false, false, false, false]);
      details.forEach((d, i) => {
        const summary = d.querySelector(':scope > summary');
        expect(summary).not.toBeNull();
        expect(summary?.querySelectorAll('h3').length).toBe(1);
        expect(summary?.querySelector('h3')?.textContent).toBe(text.items[i].question);
        expect(summary?.querySelector('[aria-hidden="true"]')).not.toBeNull();
      });
    });

    it('has every answer in the markup, also while closed', () => {
      const answers = Array.from(el.querySelectorAll('details > .fq__a p')).map(p => p.textContent);
      expect(answers).toEqual(text.items.map(item => item.answer));
    });

    it('keeps real spaces between a question and its answer', () => {
      const first = el.querySelector('details')?.textContent?.replace(/\s+/g, ' ').trim();
      expect(first).toBe(`${text.items[0].question} ${text.items[0].answer}`);
    });

    it('has no script, buttons, links or inline styles', () => {
      expect(el.querySelectorAll('script, button, a, [style]').length).toBe(0);
    });

    it('names no price: no digit next to a currency sign or word in any answer', () => {
      const price = /\d\s*(€|\$|£|eur\b|euros?\b|dollar)|(€|\$|£)\s*\d/i;
      text.items.forEach(item => expect(price.test(item.answer)).toBe(false));
      expect(/\d/.test(text.items[0].answer)).toBe(false);
    });
  });

  it('has the German questions of the prototype', () => {
    expect(questionsDe.items.map(i => i.question)).toEqual([
      'Was kostet das?',
      'Sind meine Daten sicher?',
      'Was, wenn der Assistent etwas Falsches sagt?',
      'Ersetzt das meine Mitarbeiter?',
      'Wir sind kein Handwerksbetrieb. Passt das trotzdem?',
    ]);
  });
});
