import { describe, it, expect } from 'vitest';
import { HOURS_RANGE, MONEY, RATE_RANGE, calculateSavings, snapToRange } from './savings';

describe('calculateSavings', () => {
  it('gives 14 hours, 560 and 6720 for the start values', () => {
    expect(calculateSavings(HOURS_RANGE.start, RATE_RANGE.start)).toEqual({ savedHours: 14, perMonth: 560, perYear: 6720 });
  });

  it('handles the minimum of both sliders', () => {
    expect(calculateSavings(2, 25)).toEqual({ savedHours: 3, perMonth: 80, perYear: 960 });
  });

  it('handles the maximum of both sliders', () => {
    expect(calculateSavings(30, 80)).toEqual({ savedHours: 43, perMonth: 3440, perYear: 41280 });
  });

  it('rounds the hours to the nearest whole hour', () => {
    expect(calculateSavings(3, 40).savedHours).toBe(4); // 4.33 rounds down
    expect(calculateSavings(8, 40).savedHours).toBe(12); // 11.55 rounds up
  });

  it('rounds the monthly value on the half up to the next ten', () => {
    // 3 hours x 25 = 75, that is 7.5 tens: up to 80.
    expect(calculateSavings(2, 25).perMonth).toBe(80);
    // 3 hours x 35 = 105, 10.5 tens: up to 110.
    expect(calculateSavings(2, 35).perMonth).toBe(110);
  });

  it('always has a year that is twelve months', () => {
    for (let h = HOURS_RANGE.min; h <= HOURS_RANGE.max; h += HOURS_RANGE.step) {
      const result = calculateSavings(h, 55);
      expect(result.perYear).toBe(result.perMonth * 12);
    }
  });

  it('puts values outside the range on its limits', () => {
    expect(calculateSavings(-5, 0)).toEqual(calculateSavings(2, 25));
    expect(calculateSavings(500, 9999)).toEqual(calculateSavings(30, 80));
  });

  it('puts values between steps on the nearest step', () => {
    expect(calculateSavings(9.6, 42)).toEqual(calculateSavings(10, 40));
    expect(calculateSavings(10, 42.6)).toEqual(calculateSavings(10, 45));
  });

  it('falls back to the start values for input that is not a number', () => {
    const start = calculateSavings(HOURS_RANGE.start, RATE_RANGE.start);
    expect(calculateSavings(Number.NaN, Number.NaN)).toEqual(start);
    expect(calculateSavings(Infinity, -Infinity)).toEqual(start);
  });
});

describe('snapToRange', () => {
  it('keeps values on the grid, clamps and snaps others', () => {
    expect(snapToRange(40, RATE_RANGE)).toBe(40);
    expect(snapToRange(1, HOURS_RANGE)).toBe(2);
    expect(snapToRange(31, HOURS_RANGE)).toBe(30);
    expect(snapToRange(27, RATE_RANGE)).toBe(25);
    expect(snapToRange(28, RATE_RANGE)).toBe(30);
    expect(snapToRange(Number.NaN, RATE_RANGE)).toBe(40);
  });
});

describe('money per language', () => {
  it('counts in euros on softlyx.de and in lira on softlyx.tr', () => {
    expect(MONEY.de).toEqual({ currency: 'EUR', rate: RATE_RANGE });
    expect(MONEY.en).toEqual({ currency: 'EUR', rate: RATE_RANGE });
    expect(MONEY.tr).toEqual({ currency: 'TRY', rate: { min: 500, max: 3000, step: 100, start: 1000 } });
  });

  it('puts a lira rate on the lira grid', () => {
    expect(calculateSavings(10, 1000, MONEY.tr.rate)).toEqual({ savedHours: 14, perMonth: 14000, perYear: 168000 });
    expect(calculateSavings(10, 100, MONEY.tr.rate).perMonth).toBe(7000);
    expect(calculateSavings(10, 9999, MONEY.tr.rate).perMonth).toBe(42000);
  });
});
