import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { By } from '@angular/platform-browser';
import { CheckResult } from './check-result';
import { CheckFlow } from '../check-flow';
import { CHECK_EXAMPLE_SCORES } from '../check-example';
import { RingGauge } from '../../shared/ring-gauge/ring-gauge';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { LangService } from '../../services/lang.service';
import { checkResultDe } from '../../i18n/sections/check-result.de';
import { checkResultEn, CheckResultText } from '../../i18n/sections/check-result.en';
import { host } from '../../../testing/fixture';

describe('CheckResult', () => {
  let reduced: boolean;
  let fixture: ComponentFixture<CheckResult>;
  let el: HTMLElement;

  const render = (lang: 'de' | 'en' = 'de', platform?: string) => {
    TestBed.configureTestingModule({
      providers: [
        CheckFlow,
        { provide: REDUCED_MOTION, useValue: () => reduced },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(CheckResult);
    TestBed.tick();
    el = host(fixture);
  };
  const plain = (node: Element | null) => node?.textContent?.replace(/\s+/g, ' ').trim();
  const gauges = () => fixture.debugElement.queryAll(By.directive(RingGauge));
  const cards = () => Array.from(el.querySelectorAll('.result__cards > li'));
  const gaugeActive = () => gauges().map((g) => (g.componentInstance as RingGauge).active());

  beforeEach(() => {
    vi.useFakeTimers();
    reduced = false;
  });
  afterEach(() => vi.useRealTimers());

  describe.each([
    ['de', checkResultDe],
    ['en', checkResultEn],
  ] as const)('content in %s', (lang, t: CheckResultText) => {
    beforeEach(() => render(lang));

    it('shows the note, the three gauges with shared scores, labels and verdicts', () => {
      expect(el.querySelector('.result__note')?.textContent?.trim()).toBe(t.note);
      const list = gauges().map((g) => g.componentInstance as RingGauge);
      expect(list.map((g) => g.value())).toEqual(CHECK_EXAMPLE_SCORES.map((s) => s.value));
      expect(list.map((g) => g.label())).toEqual(CHECK_EXAMPLE_SCORES.map((s) => t.scores[s.id]));
      expect(list.map((g) => g.verdict())).toEqual([t.verdicts.fair, t.verdicts.good, t.verdicts.fair]);
      expect(list.every((g) => g.valueSuffix() === t.valueSuffix)).toBe(true);
    });

    it('shows four cards with number, topic, finding and tip as readable text', () => {
      expect(cards().length).toBe(4);
      cards().forEach((card, i) => {
        const f = t.findings[i];
        expect(plain(card.querySelector('.result__tag'))).toBe(`0${i + 1} ${f.topic}`);
        expect(card.querySelector('.result__finding')?.textContent?.trim()).toBe(f.finding);
        expect(plain(card.querySelector('.result__tip'))).toBe(`${t.tipLead} ${f.tip}`);
      });
    });

    it('names the findings list', () => {
      expect(el.querySelector('ul')?.getAttribute('aria-label')).toBe(t.findingsLabel);
    });
  });

  describe('structure', () => {
    beforeEach(() => render());

    it('uses an h3 for the findings, the assistant and the hand-over and no other heading', () => {
      const headings = Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6'));
      expect(headings.map((h) => h.tagName)).toEqual(['H3', 'H3', 'H3']);
      expect(headings[0].textContent?.trim()).toBe(checkResultDe.findingsHeading);
    });

    it('has the assistant and the hand-over in their slots, after the findings', () => {
      const slots = Array.from(el.querySelectorAll('[data-slot]'));
      expect(slots.map((s) => s.getAttribute('data-slot'))).toEqual(['assistant', 'handoff']);
      expect(slots[0].children[0]?.tagName).toBe('APP-CHECK-ASSISTANT');
      expect(slots[1].querySelector('app-check-handoff')).not.toBeNull();
      const findings = el.querySelector('.result__findings') as Element;
      expect(findings.compareDocumentPosition(slots[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

    it('has no inline styles and nothing focusable outside the assistant and the hand-over', () => {
      expect(el.querySelector('[style]')).toBeNull();
      const outside = Array.from(el.querySelectorAll('a, button, input, select, textarea, [tabindex]'))
        .filter((node) => !node.closest('app-check-assistant, app-check-handoff'));
      expect(outside).toEqual([]);
    });

    it('keeps real spaces between the pieces of the text', () => {
      expect(plain(el.querySelector('.result__card'))).toMatch(/^01 Tempo Auf dem Handy .* Das hilft: Das große/);
    });
  });

  describe('motion', () => {
    it('switches the gauges on one after another and clears its timers on destroy', () => {
      render();
      expect(gaugeActive()).toEqual([false, false, false]);
      vi.advanceTimersByTime(250);
      TestBed.tick();
      expect(gaugeActive()).toEqual([true, false, false]);
      vi.advanceTimersByTime(140);
      TestBed.tick();
      expect(gaugeActive()).toEqual([true, true, false]);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('switches all gauges on at once with reduced motion, without timers', () => {
      reduced = true;
      render();
      expect(gaugeActive()).toEqual([true, true, true]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('has the values in the markup on the server', () => {
      render('de', 'server');
      expect(gaugeActive()).toEqual([true, true, true]);
      expect(el.textContent).toContain(checkResultDe.findings[0].finding);
    });
  });
});
