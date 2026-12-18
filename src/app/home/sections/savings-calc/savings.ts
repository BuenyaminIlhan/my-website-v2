import type { Lang } from '../../../i18n/translations';

/** One slider: its limits, its step and where it starts. */
export interface SliderRange {
  readonly min: number;
  readonly max: number;
  readonly step: number;
  readonly start: number;
}

/** Hours per week spent on quotes, callbacks and searching. */
export const HOURS_RANGE: SliderRange = { min: 2, max: 30, step: 1, start: 10 };

/** Cost of one office hour, in euros. */
export const RATE_RANGE: SliderRange = { min: 25, max: 80, step: 5, start: 40 };

/** The currency of a language and the slider for the cost of an office hour in it. */
export interface MoneyConfig {
  readonly currency: string;
  readonly rate: SliderRange;
}

/**
 * softlyx.de counts in euros in both its languages; softlyx.tr counts in lira, starting
 * at 1,000 TL an office hour with a slider from 500 to 3,000 (owner, 2026-12-18).
 */
export const MONEY: Readonly<Record<Lang, MoneyConfig>> = {
  de: { currency: 'EUR', rate: RATE_RANGE },
  en: { currency: 'EUR', rate: RATE_RANGE },
  tr: { currency: 'TRY', rate: { min: 500, max: 3000, step: 100, start: 1000 } },
};

/** Working weeks per month, as in the approved prototype. */
const WEEKS_PER_MONTH = 4.33;
/** One third of the work falls away. */
const SAVED_SHARE_DIVISOR = 3;
/** The monthly value is rounded to whole tens. */
const VALUE_ROUNDING = 10;
const MONTHS_PER_YEAR = 12;

export interface Savings {
  /** Hours saved per month. */
  readonly savedHours: number;
  /** Value of those hours per month, in whole tens. */
  readonly perMonth: number;
  /** Twelve months of it. */
  readonly perYear: number;
}

/** Puts a value on the slider's grid: inside the limits and on a step. Not a number: the start. */
export function snapToRange(value: number, range: SliderRange): number {
  if (!Number.isFinite(value)) return range.start;
  const steps = Math.round((value - range.min) / range.step);
  const snapped = range.min + steps * range.step;
  return Math.min(range.max, Math.max(range.min, snapped));
}

/** The estimate for the two slider values. Inputs outside the grid are put on it first. */
export function calculateSavings(hoursPerWeek: number, hourlyCost: number, rateRange: SliderRange = RATE_RANGE): Savings {
  const hours = snapToRange(hoursPerWeek, HOURS_RANGE);
  const rate = snapToRange(hourlyCost, rateRange);
  const savedHours = Math.round((hours * WEEKS_PER_MONTH) / SAVED_SHARE_DIVISOR);
  const perMonth = Math.round((savedHours * rate) / VALUE_ROUNDING) * VALUE_ROUNDING;
  return { savedHours, perMonth, perYear: perMonth * MONTHS_PER_YEAR };
}
