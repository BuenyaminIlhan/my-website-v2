import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { GAUGE_DURATION_MS, GaugeVerdicts, RingGauge, clampScore, rateScore } from './ring-gauge';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { host } from '../../../testing/fixture';

const WORDS: GaugeVerdicts = { good: 'gut', fair: 'ausbaufähig', weak: 'schwach' };

describe('rateScore', () => {
  it.each([
    [0, 'weak'],
    [49, 'weak'],
    [50, 'fair'],
    [89, 'fair'],
    [90, 'good'],
    [100, 'good'],
  ] as const)('rates %i as %s', (value, rating) => {
    expect(rateScore(value)).toBe(rating);
  });

  it('clamps out-of-range and odd values first', () => {
    expect(rateScore(-20)).toBe('weak');
    expect(rateScore(250)).toBe('good');
    expect(rateScore(89.6)).toBe('good');
    expect(rateScore(49.4)).toBe('weak');
    expect(rateScore(Number.NaN)).toBe('weak');
  });
});

describe('clampScore', () => {
  it('rounds and clamps to 0..100', () => {
    expect(clampScore(54.4)).toBe(54);
    expect(clampScore(-1)).toBe(0);
    expect(clampScore(101)).toBe(100);
    expect(clampScore(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('RingGauge', () => {
  let fixture: ComponentFixture<RingGauge>;
  let reduced: boolean;

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const el = () => host(fixture);
  const q = (selector: string) => el().querySelector(selector);
  const number = () => q('.ring-gauge__number')?.textContent?.trim() ?? '';
  const offset = (selector: string) => q(selector)?.getAttribute('stroke-dashoffset');
  const create = (platform?: string) => {
    TestBed.configureTestingModule({
      providers: [
        { provide: REDUCED_MOTION, useValue: () => reduced },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    fixture = TestBed.createComponent(RingGauge);
    fixture.componentRef.setInput('value', 54);
    fixture.componentRef.setInput('label', 'Tempo');
    fixture.componentRef.setInput('verdicts', WORDS);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    reduced = false;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('inactive', () => {
    beforeEach(() => create());

    it('is empty: no number, no spoken reading, arc and dot at the start', () => {
      expect(number()).toBe('');
      expect(q('.sr-only')).toBeNull();
      expect(offset('.ring-gauge__arc')).toBe('100');
      expect(offset('.ring-gauge__dot')).toBe('0');
      expect(q('.ring-gauge--on')).toBeNull();
    });

    it('shows the label and starts no timer', () => {
      expect(q('.ring-gauge__label')?.textContent).toBe('Tempo');
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('turning active', () => {
    beforeEach(() => create());

    it('fills the arc to the value at once (CSS animates it) and counts up the number', () => {
      set({ active: true });
      expect(offset('.ring-gauge__arc')).toBe('46');
      expect(offset('.ring-gauge__dot')).toBe('-54');
      expect(number()).toBe('0');
      vi.advanceTimersByTime(GAUGE_DURATION_MS / 2);
      fixture.detectChanges();
      const midway = Number(number());
      expect(midway).toBeGreaterThan(0);
      expect(midway).toBeLessThanOrEqual(54);
      vi.advanceTimersByTime(GAUGE_DURATION_MS);
      fixture.detectChanges();
      expect(number()).toBe('54');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('shows the verdict word as done only after the count', () => {
      set({ active: true });
      expect(q('.ring-gauge--done')).toBeNull();
      vi.advanceTimersByTime(GAUGE_DURATION_MS + 50);
      fixture.detectChanges();
      expect(q('.ring-gauge--done')).not.toBeNull();
      expect(q('.ring-gauge__verdict')?.textContent).toBe('ausbaufähig');
    });

    it('resets everything when it turns false again, even mid-count', () => {
      set({ active: true });
      vi.advanceTimersByTime(400);
      set({ active: false });
      expect(vi.getTimerCount()).toBe(0);
      expect(number()).toBe('');
      expect(offset('.ring-gauge__arc')).toBe('100');
      expect(q('.sr-only')).toBeNull();
      expect(q('.ring-gauge--done')).toBeNull();
    });

    it('counts again from the start after a reset', () => {
      set({ active: true });
      vi.advanceTimersByTime(GAUGE_DURATION_MS + 50);
      set({ active: false });
      set({ active: true });
      expect(number()).toBe('0');
      vi.advanceTimersByTime(GAUGE_DURATION_MS + 50);
      fixture.detectChanges();
      expect(number()).toBe('54');
    });

    it('stops its timer when destroyed mid-count', () => {
      set({ active: true });
      vi.advanceTimersByTime(300);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('value and words', () => {
    beforeEach(() => create());

    it.each([
      [49, 'schwach'],
      [50, 'ausbaufähig'],
      [89, 'ausbaufähig'],
      [90, 'gut'],
    ])('value %i reads %s', (value, word) => {
      set({ value, active: true });
      expect(q('.ring-gauge__verdict')?.textContent).toBe(word);
    });

    it('clamps and rounds the value on the way in', () => {
      set({ value: 140.7, active: true });
      expect(offset('.ring-gauge__arc')).toBe('0');
      set({ value: -5 });
      expect(offset('.ring-gauge__arc')).toBe('100');
      set({ value: 62.6 });
      expect(offset('.ring-gauge__arc')).toBe('37');
    });

    it('keeps the arc colour the same for every rating', () => {
      set({ value: 20, active: true });
      const weak = q('.ring-gauge__arc')?.getAttribute('class');
      set({ value: 95 });
      expect(q('.ring-gauge__arc')?.getAttribute('class')).toBe(weak);
    });
  });

  describe('assistive technology', () => {
    beforeEach(() => create());

    it('hides the whole picture, including the counting number, from screen readers', () => {
      expect(q('.ring-gauge')?.getAttribute('aria-hidden')).toBe('true');
      expect(q('.ring-gauge__number')?.closest('[aria-hidden="true"]')).not.toBeNull();
    });

    it('offers one steady reading with the final value from the first moment', () => {
      set({ active: true, valueSuffix: ' von 100' });
      const reading = q('.sr-only');
      expect(reading?.textContent).toBe('Tempo: 54 von 100, ausbaufähig');
      expect(reading?.closest('[aria-hidden="true"]')).toBeNull();
      const node = reading;
      vi.advanceTimersByTime(GAUGE_DURATION_MS + 50);
      fixture.detectChanges();
      expect(q('.sr-only')).toBe(node);
      expect(q('.sr-only')?.textContent).toBe('Tempo: 54 von 100, ausbaufähig');
    });

    it('has no inline style attribute anywhere', () => {
      set({ active: true });
      expect(el().querySelectorAll('[style]')).toHaveLength(0);
    });
  });

  describe('reduced motion', () => {
    it('shows the final number and verdict at once, with no timer', () => {
      reduced = true;
      create();
      set({ active: true });
      expect(number()).toBe('54');
      expect(q('.ring-gauge--done')).not.toBeNull();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('reads the preference when active turns true, not before', () => {
      create();
      reduced = true;
      set({ active: true });
      expect(number()).toBe('54');
    });
  });

  describe('on the server', () => {
    it('renders the final state without any timer', () => {
      create('server');
      set({ active: true });
      expect(number()).toBe('54');
      expect(q('.ring-gauge--done')).not.toBeNull();
      expect(offset('.ring-gauge__arc')).toBe('46');
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
