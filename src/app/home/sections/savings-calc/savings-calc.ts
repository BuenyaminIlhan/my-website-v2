import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, PLATFORM_ID, WritableSignal,
  afterNextRender, computed, inject, signal, viewChild,
} from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { CountUp, countUp } from '../../../motion/count-up';
import { sectionText } from '../../../i18n/sections/section-text';
import { savingsCalcDe } from '../../../i18n/sections/savings-calc.de';
import { savingsCalcEn } from '../../../i18n/sections/savings-calc.en';
import { savingsCalcTr } from '../../../i18n/sections/savings-calc.tr';
import { HOURS_RANGE, MONEY, Savings, SliderRange, calculateSavings, snapToRange } from './savings';
import { LangService } from '../../../services/lang.service';

/** How long the figures glide to a new value. */
export const GLIDE_MS = 650;

interface Formats {
  readonly number: Intl.NumberFormat;
  readonly money: Intl.NumberFormat;
}

/** One pair of formatters per language and currency, built on first use and kept: never per frame. */
const FORMATS = new Map<string, Formats>();

function formatsFor(locale: string, currency: string): Formats {
  const key = `${locale} ${currency}`;
  let formats = FORMATS.get(key);
  if (!formats) {
    formats = {
      number: new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }),
      money: new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }),
    };
    FORMATS.set(key, formats);
  }
  return formats;
}

/** Share of the track that is filled, in percent. */
export function fillPercent(value: number, range: SliderRange): number {
  return ((value - range.min) / (range.max - range.min)) * 100;
}

/** Fills {name} placeholders of a text. */
function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
}

/**
 * The savings example: two native sliders and three figures. The figures glide to the
 * new value; with reduced motion they jump. The gliding numbers are hidden from
 * assistive technology, a visually hidden sentence in a polite live region holds the
 * final values instead. The server renders the start values.
 */
@Component({
  selector: 'app-home-savings-calc',
  imports: [Reveal],
  templateUrl: './savings-calc.html',
  styleUrl: './savings-calc.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSavingsCalc {
  readonly text = sectionText({ de: savingsCalcDe, en: savingsCalcEn, tr: savingsCalcTr });
  /** Currency and rate slider of the page's language; a page never changes its language. */
  private readonly currency = MONEY[inject(LangService).current()];
  protected readonly hoursRange = HOURS_RANGE;
  protected readonly rateRange = this.currency.rate;

  private readonly hours = signal(HOURS_RANGE.start);
  private readonly rate = signal(this.rateRange.start);
  private readonly target = computed(() => calculateSavings(this.hours(), this.rate(), this.rateRange));
  /** What the figures show right now; trails the target while a glide runs. */
  private readonly shown = signal<Savings>(calculateSavings(HOURS_RANGE.start, this.rateRange.start, this.rateRange));

  private readonly formats = computed(() => formatsFor(this.text().locale, this.currency.currency));
  private readonly hoursInput = viewChild.required<ElementRef<HTMLInputElement>>('hoursInput');
  private readonly rateInput = viewChild.required<ElementRef<HTMLInputElement>>('rateInput');
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private glides: CountUp[] = [];

  protected readonly money = (value: number): string => this.formats().money.format(value);
  protected readonly hoursOutput = computed(() => `${this.hours()} ${this.text().hoursUnit}`);
  protected readonly rateOutput = computed(() => this.money(this.rate()));
  protected readonly hoursSpoken = computed(() => fill(this.text().hoursSpoken, { value: String(this.hours()) }));
  protected readonly rateSpoken = computed(() => fill(this.text().rateSpoken, { value: this.formats().number.format(this.rate()) }));
  protected readonly figures = computed(() => {
    const { number, money } = this.formats();
    const { savedHours, perMonth, perYear } = this.shown();
    return { savedHours: number.format(savedHours), perMonth: money.format(perMonth), perYear: money.format(perYear) };
  });
  /** The final values in one sentence, never the intermediate ones. */
  protected readonly summary = computed(() => {
    const { number, money } = this.formats();
    const { savedHours, perMonth, perYear } = this.target();
    return fill(this.text().summary, {
      hours: number.format(savedHours), month: money.format(perMonth), year: money.format(perYear),
    });
  });

  constructor() {
    // Browser only: afterNextRender does not run on the server; the check keeps it so under test too.
    afterNextRender(() => { if (this.isBrowser) this.syncWithControls(); });
    inject(DestroyRef).onDestroy(() => this.cancelGlides());
  }

  protected onHours(event: Event): void {
    this.move(this.hours, HOURS_RANGE, event);
  }

  protected onRate(event: Event): void {
    this.move(this.rate, this.rateRange, event);
  }

  private move(state: WritableSignal<number>, range: SliderRange, event: Event): void {
    const input = event.target as HTMLInputElement;
    state.set(snapToRange(Number(input.value), range));
    this.paint(input, range, state());
    this.glideTo(this.target());
  }

  /** The browser may restore slider positions on reload: take them over without a glide. */
  private syncWithControls(): void {
    const sliders = [
      { input: this.hoursInput().nativeElement, range: HOURS_RANGE, state: this.hours },
      { input: this.rateInput().nativeElement, range: this.rateRange, state: this.rate },
    ];
    for (const { input, range, state } of sliders) {
      state.set(snapToRange(Number(input.value), range));
      this.paint(input, range, state());
    }
    this.shown.set(this.target());
  }

  /** Sets the filled part of the track; the stylesheet has the same values for the start. */
  private paint(input: HTMLInputElement, range: SliderRange, value: number): void {
    input.style.setProperty('--p', `${fillPercent(value, range)}%`);
  }

  private glideTo(target: Savings): void {
    this.cancelGlides();
    const from = this.shown();
    const reducedMotion = this.prefersReducedMotion();
    const glide = (key: keyof Savings): CountUp => countUp({
      from: from[key],
      to: target[key],
      durationMs: GLIDE_MS,
      reducedMotion,
      onValue: value => this.shown.update(current => ({ ...current, [key]: value })),
    });
    this.glides = [glide('savedHours'), glide('perMonth'), glide('perYear')];
  }

  private cancelGlides(): void {
    for (const glide of this.glides) glide.cancel();
    this.glides = [];
  }
}
