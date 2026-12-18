import type { Lang } from '../../../i18n/translations';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { PLATFORM_ID } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { HomeSavingsCalc, GLIDE_MS, fillPercent } from './savings-calc';
import { HOURS_RANGE, RATE_RANGE } from './savings';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { savingsCalcDe } from '../../../i18n/sections/savings-calc.de';
import { savingsCalcEn } from '../../../i18n/sections/savings-calc.en';
import { savingsCalcTr } from '../../../i18n/sections/savings-calc.tr';
import { host } from '../../../../testing/fixture';

function must<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('expected element is missing');
  return value;
}

/** Intl separates number and sign with a no-break space; compare with plain spaces. */
const plain = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim();

type SliderId = 'calc-hours' | 'calc-rate';

describe('HomeSavingsCalc', () => {
  let fixture: ComponentFixture<HomeSavingsCalc>;
  let el: HTMLElement;

  const render = (lang: Lang, options: { reduced?: boolean; platform?: string } = {}) => {
    const { reduced = false, platform } = options;
    const providers: { provide: unknown; useValue: unknown }[] = [{ provide: REDUCED_MOTION, useValue: () => reduced }];
    if (platform) providers.push({ provide: PLATFORM_ID, useValue: platform });
    TestBed.configureTestingModule({ providers });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeSavingsCalc);
    fixture.detectChanges();
    el = host(fixture);
  };

  const input = (id: SliderId) => must(el.querySelector<HTMLInputElement>(`#${id}`));
  const output = (id: SliderId) => must(el.querySelector<HTMLOutputElement>(`output[for="${id}"]`));
  const figures = () => Array.from(el.querySelectorAll('.res b')).map(b => plain(b.textContent));
  const sentence = () => plain(el.querySelector('.calc__sr')?.textContent);
  const move = (id: SliderId, value: number) => {
    const slider = input(id);
    slider.value = String(value);
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
  };
  const settle = () => { vi.advanceTimersByTime(GLIDE_MS + 100); fixture.detectChanges(); };

  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  const cases = [
    {
      lang: 'de', text: savingsCalcDe, start: ['14', '560 €', '6.720 €'],
      hoursOut: '10 Std.', rateOut: '40 €', hoursWords: '10 Stunden pro Woche', rateWords: '40 Euro pro Stunde',
    },
    {
      lang: 'en', text: savingsCalcEn, start: ['14', '€560', '€6,720'],
      hoursOut: '10 hrs', rateOut: '€40', hoursWords: '10 hours a week', rateWords: '40 euros an hour',
    },
    {
      // softlyx.tr counts in lira: 1,000 TL an office hour, slider from 500 to 3,000 (owner, 2026-12-18).
      lang: 'tr', text: savingsCalcTr, start: ['14', '₺14.000', '₺168.000'],
      hoursOut: '10 saat', rateOut: '₺1.000', hoursWords: 'haftada 10 saat', rateWords: 'saatte 1.000 lira',
      rate: ['500', '3000', '100', '1000'],
    },
  ] as const;

  describe.each(cases)('in $lang', ({ lang, text, start, hoursOut, rateOut, hoursWords, rateWords, ...rest }) => {
    beforeEach(() => { render(lang); });

    it('has the head with eyebrow, one h2, the lead and no h1', () => {
      expect(plain(el.querySelector('.sx-eyebrow')?.textContent)).toBe(`03 ${text.eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelector('.sx-lead')?.textContent).toBe(text.lead);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = must(el.querySelector('section'));
      expect(section.id).toBe('');
      expect(section.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('ties labels and outputs to their sliders', () => {
      for (const [id, label] of [['calc-hours', text.hoursLabel], ['calc-rate', text.rateLabel]] as const) {
        expect(el.querySelector(`label[for="${id}"]`)?.textContent).toBe(label);
        expect(input(id).type).toBe('range');
        expect(output(id).htmlFor.contains(id)).toBe(true);
      }
    });

    it('sets the ranges, steps and start values', () => {
      const hours = input('calc-hours');
      const rate = input('calc-rate');
      expect([hours.min, hours.max, hours.step, hours.value]).toEqual(['2', '30', '1', '10']);
      const expected = 'rate' in rest ? rest.rate : ['25', '80', '5', '40'];
      expect([rate.min, rate.max, rate.step, rate.value]).toEqual(expected);
    });

    it('shows the start values, the spoken values and the results', () => {
      expect(plain(output('calc-hours').textContent)).toBe(hoursOut);
      expect(plain(output('calc-rate').textContent)).toBe(rateOut);
      expect(input('calc-hours').getAttribute('aria-valuetext')).toBe(hoursWords);
      expect(input('calc-rate').getAttribute('aria-valuetext')).toBe(rateWords);
      expect(figures()).toEqual(start);
      expect(sentence()).toContain(start[1]);
      expect(sentence()).toContain(start[2]);
    });

    it('marks the result as an estimate', () => {
      expect(el.querySelector('.calc__note')?.textContent).toBe(text.estimate);
    });

    it('keeps words apart in the plain text of the results', () => {
      expect(plain(el.querySelector('.res')?.textContent)).toBe(
        `${start[0]} ${text.savedHoursLabel} ${start[1]} ${text.perMonthLabel} ${start[2]} ${text.perYearLabel}`);
    });

    it('hides the gliding figures from assistive technology and announces politely', () => {
      expect(el.querySelector('.res')?.getAttribute('aria-hidden')).toBe('true');
      const live = must(el.querySelector('.calc__sr'));
      expect(live.getAttribute('aria-live')).toBe('polite');
      expect(live.closest('[aria-hidden="true"]')).toBeNull();
    });

    it('has no inline style attribute in the markup, only the sliders carry the script-set fill', () => {
      const styled = Array.from(el.querySelectorAll('[style]'));
      expect(styled.every(node => node.matches('input[type="range"]'))).toBe(true);
    });
  });

  describe('moving a slider', () => {
    beforeEach(() => { render('de'); });

    it('updates output, spoken value and sentence at once, the figures after the glide', () => {
      move('calc-hours', 20);
      expect(plain(output('calc-hours').textContent)).toBe('20 Std.');
      expect(input('calc-hours').getAttribute('aria-valuetext')).toBe('20 Stunden pro Woche');
      expect(sentence()).toContain('29 gesparte Stunden');
      expect(sentence()).toContain('1.160 €');
      expect(sentence()).toContain('13.920 €');
      expect(figures()[0]).toBe('14');
      settle();
      expect(figures()).toEqual(['29', '1.160 €', '13.920 €']);
    });

    it('glides through values on the way', () => {
      move('calc-rate', 80);
      vi.advanceTimersByTime(200);
      fixture.detectChanges();
      const month = Number(figures()[1].replace(/\D/g, ''));
      expect(month).toBeGreaterThan(560);
      expect(month).toBeLessThan(1120);
      settle();
      expect(figures()[1]).toBe('1.120 €');
    });

    it('fills the track in step with the value', () => {
      move('calc-hours', 30);
      expect(input('calc-hours').style.getPropertyValue('--p')).toBe('100%');
      move('calc-rate', 25);
      expect(input('calc-rate').style.getPropertyValue('--p')).toBe('0%');
      expect(fillPercent(HOURS_RANGE.start, HOURS_RANGE)).toBeCloseTo(28.571, 2);
      expect(fillPercent(RATE_RANGE.start, RATE_RANGE)).toBeCloseTo(27.273, 2);
    });

    it('cancels a running glide when the slider moves again', () => {
      move('calc-hours', 30);
      vi.advanceTimersByTime(100);
      fixture.detectChanges();
      move('calc-hours', 2);
      expect(vi.getTimerCount()).toBe(3);
      settle();
      expect(figures()).toEqual(['3', '120 €', '1.440 €']);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('leaves no timer when destroyed during a glide', () => {
      move('calc-hours', 30);
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  it('jumps without any timer with reduced motion', () => {
    render('de', { reduced: true });
    move('calc-hours', 20);
    expect(vi.getTimerCount()).toBe(0);
    expect(figures()).toEqual(['29', '1.160 €', '13.920 €']);
  });

  describe('on the server', () => {
    beforeEach(() => { render('de', { platform: 'server' }); });

    it('renders the start values as text and sets no style attribute', () => {
      expect(figures()).toEqual(['14', '560 €', '6.720 €']);
      expect(input('calc-hours').getAttribute('value')).toBe('10');
      expect(input('calc-rate').getAttribute('value')).toBe('40');
      expect(el.querySelector('.calc__note')).not.toBeNull();
      expect(el.querySelector('[style]')).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
