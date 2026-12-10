import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { CheckAssistant } from './check-assistant';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { LangService } from '../../services/lang.service';
import { checkAssistantDe } from '../../i18n/sections/check-assistant.de';
import { checkAssistantEn, CheckAssistantText } from '../../i18n/sections/check-assistant.en';
import { host } from '../../../testing/fixture';

describe('CheckAssistant', () => {
  let reduced: boolean;
  let fixture: ComponentFixture<CheckAssistant>;
  let el: HTMLElement;

  const render = (lang: 'de' | 'en' = 'de') => {
    TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => reduced }] });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(CheckAssistant);
    TestBed.tick();
    el = host(fixture);
  };
  const plain = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim();
  const chips = () => Array.from(el.querySelectorAll<HTMLButtonElement>('.chat-log__chip'));
  const bubbles = () => Array.from(el.querySelectorAll('.chat-log__bubble:not(.chat-log__typing)'));
  const advance = (ms: number) => {
    vi.advanceTimersByTime(ms);
    TestBed.tick();
  };
  const ask = (index: number) => {
    chips()[index].click();
    TestBed.tick();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    reduced = true;
  });
  afterEach(() => vi.useRealTimers());

  describe.each([
    ['de', checkAssistantDe],
    ['en', checkAssistantEn],
  ] as const)('content in %s', (lang, t: CheckAssistantText) => {
    beforeEach(() => render(lang));

    it('shows the example badge in the heading, and the lead', () => {
      expect(el.querySelector('.assistant__badge')?.textContent?.trim()).toBe(t.badge);
      expect(plain(el.querySelector('h3'))).toBe(`${t.badge} ${t.heading}`);
      expect(el.querySelector('.assistant__lead')?.textContent?.trim()).toBe(t.lead);
    });

    it('starts with the greeting and offers the three questions as buttons', () => {
      expect(bubbles().length).toBe(1);
      expect(plain(bubbles()[0])).toContain(t.greeting);
      expect(chips().map((b) => b.textContent?.trim())).toEqual(t.questions.map((q) => q.question));
      expect(t.questions.length).toBe(3);
    });

    it('names the speakers for screen readers', () => {
      expect(el.querySelector('[role="log"]')?.getAttribute('aria-label')).toBe(t.labels.log);
      expect(plain(bubbles()[0])).toContain(`${t.labels.assistant}: ${t.greeting}`);
    });

    it('shows the panel with its groups as lists of plain chips', () => {
      expect(el.querySelector('.assistant__title')?.textContent?.trim()).toBe(t.panelTitle);
      const lists = Array.from(el.querySelectorAll('.assistant__panel ul'));
      expect(lists.length).toBe(2);
      lists.forEach((list, i) => {
        expect(list.getAttribute('aria-label')).toBe(t.groups[i].title);
        expect(Array.from(list.children, (li) => li.textContent?.trim())).toEqual([...t.groups[i].items]);
      });
      expect(el.querySelector('.assistant__panel button, .assistant__panel a')).toBeNull();
      expect(el.querySelector('.assistant__foot')?.textContent?.trim()).toBe(t.panelFoot);
    });

    it('gives every question its own stored answer, in the order asked', () => {
      // The chosen question leaves the list, so the first chip is always the next one.
      t.questions.forEach((q, index) => {
        ask(0);
        const texts = bubbles().map((b) => plain(b) ?? '');
        expect(texts.length).toBe(1 + 2 * (index + 1));
        expect(texts.at(-2)).toContain(`${t.labels.visitor}: ${q.question}`);
        expect(texts.at(-1)).toContain(`${t.labels.assistant}: ${q.answer}`);
      });
    });

    it('answers a chosen question from its own entry, not from its position', () => {
      ask(2);
      expect(plain(bubbles().at(-1) ?? null)).toContain(t.questions[2].answer);
    });

    it('does not offer a chosen question again', () => {
      ask(1);
      expect(chips().map((b) => b.textContent?.trim())).toEqual([t.questions[0].question, t.questions[2].question]);
      ask(0);
      ask(0);
      expect(chips().length).toBe(0);
      expect(bubbles().length).toBe(7);
    });

    it('never claims that a website was read or that this is the visitor\u2019s assistant', () => {
      const all = JSON.stringify(t).toLowerCase();
      ['ihr assistent', 'gelesenen seiten', 'your assistant', 'pages read'].forEach((phrase) => {
        expect(all).not.toContain(phrase);
      });
    });
  });

  describe('with motion', () => {
    beforeEach(() => {
      reduced = false;
      render();
    });

    it('shows the question and the dots first, then the answer once it has played', () => {
      ask(0);
      expect(bubbles().length).toBe(2);
      expect(el.querySelector('.chat-log__typing')).not.toBeNull();
      expect(chips().every((b) => b.disabled)).toBe(true);
      advance(5000);
      expect(el.querySelector('.chat-log__typing')).toBeNull();
      expect(bubbles().length).toBe(3);
      expect(plain(bubbles()[2])).toContain(checkAssistantDe.questions[0].answer);
      expect(chips().every((b) => !b.disabled)).toBe(true);
    });

    it('plays nothing on after it is destroyed while an answer plays', () => {
      ask(0);
      const state = fixture.componentInstance as unknown as { pending: () => unknown };
      expect(state.pending()).not.toBeNull();
      fixture.destroy();
      vi.advanceTimersByTime(5000);
      // The answer never finished, so the conversation did not move on.
      expect(state.pending()).not.toBeNull();
    });
  });

  describe('structure', () => {
    beforeEach(() => render());

    it('has h3 as the only heading and no inline style', () => {
      const headings = Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      expect(headings.map((h) => h.tagName)).toEqual(['H3']);
      ask(0);
      expect(el.querySelector('[style]')).toBeNull();
    });

    it('keeps real spaces between the pieces of the text', () => {
      expect(plain(el)).toMatch(/Beispiel Ein Assistent zum Ausprobieren/);
      expect(plain(el.querySelector('.assistant__panel'))).toBe(
        'Das weiß der Assistent Leistungen Bad Heizung Notdienst Einzugsgebiet Siegburg Troisdorf Hennef Angaben des Beispielbetriebs',
      );
    });
  });
});
