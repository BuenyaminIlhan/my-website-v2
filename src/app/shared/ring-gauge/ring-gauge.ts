import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { CountUp, countUp } from '../../motion/count-up';

/** The three ratings. Which word each one shows is up to the parent. */
export type GaugeRating = 'good' | 'fair' | 'weak';

/** The words shown for the three ratings, in the parent's language. */
export interface GaugeVerdicts {
  /** 90 and above. */
  readonly good: string;
  /** 50 to 89. */
  readonly fair: string;
  /** Below 50. */
  readonly weak: string;
}

/** Time the number takes to count up; the arc's CSS transition uses the same 1.7 s. */
export const GAUGE_DURATION_MS = 1700;

/** Clamps to 0..100 and rounds. Anything that is not a finite number becomes 0. */
export function clampScore(value: number): number {
  return Number.isFinite(value) ? Math.round(Math.min(100, Math.max(0, value))) : 0;
}

/** 90 and above is good, 50 to 89 fair, below 50 weak. Out-of-range values are clamped first. */
export function rateScore(value: number): GaugeRating {
  const score = clampScore(value);
  if (score >= 90) return 'good';
  return score >= 50 ? 'fair' : 'weak';
}

interface Tick {
  readonly major: boolean;
  readonly x1: string;
  readonly y1: string;
  readonly x2: string;
  readonly y2: string;
}

/** 60 marks around the dial; every fifth is longer. Same geometry as the prototype. */
const TICKS: readonly Tick[] = Array.from({ length: 60 }, (_, i) => {
  const angle = (i * Math.PI) / 30;
  const major = i % 5 === 0;
  const inner = major ? 51 : 53;
  const point = (r: number, axis: 'x' | 'y') =>
    (60 + r * (axis === 'x' ? Math.sin(angle) : -Math.cos(angle))).toFixed(2);
  return { major, x1: point(inner, 'x'), y1: point(inner, 'y'), x2: point(57, 'x'), y2: point(57, 'y') };
});

/**
 * Ring gauge: a score from 0 to 100 as an arc with a dot at its end, the number in the
 * middle, a label and a verdict word underneath. The parent passes all words, so the
 * component holds no language.
 *
 * ```html
 * <app-ring-gauge [value]="54" label="Speed on phones" [verdicts]="words"
 *                 valueSuffix=" of 100" [active]="done()" />
 * ```
 *
 * While `active` is false the gauge is empty and shows no number. When it turns true
 * the arc fills and the number counts up; when it turns false everything resets.
 * Screen readers get one steady reading (label, final value, verdict) while the
 * visual parts, including the counting number, are hidden from them.
 * With reduced motion, and on the server, the final state shows at once.
 */
@Component({
  selector: 'app-ring-gauge',
  templateUrl: './ring-gauge.html',
  styleUrl: './ring-gauge.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RingGauge {
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private counting: CountUp | null = null;

  /** The score, 0 to 100. Clamped and rounded. */
  readonly value = input.required<number, number>({ transform: clampScore });
  /** What is measured, for example "Speed". */
  readonly label = input.required<string>();
  /** The three verdict words. */
  readonly verdicts = input.required<GaugeVerdicts>();
  /** Text put after the value in the spoken reading, for example " of 100". Default none. */
  readonly valueSuffix = input('');
  /** False: empty, no number. True: filled. Turning it false resets the gauge. */
  readonly active = input(false);

  /** The rating of the current value. */
  readonly rating = computed(() => rateScore(this.value()));
  /** The verdict word for the current value. */
  readonly verdict = computed(() => this.verdicts()[this.rating()]);
  /** The one steady sentence for assistive technology. */
  readonly reading = computed(
    () => `${this.label()}: ${this.value()}${this.valueSuffix()}, ${this.verdict()}`,
  );

  private readonly shownState = signal(0);
  private readonly doneState = signal(false);
  /** The number on display while counting. */
  readonly shown = this.shownState.asReadonly();
  /** True once the count has reached the value; the verdict fades in then. */
  readonly done = this.doneState.asReadonly();
  /** Where the arc and its dot sit: the value while active, else the start. */
  readonly arcValue = computed(() => (this.active() ? this.value() : 0));

  protected readonly ticks = TICKS;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
    effect(() => {
      const active = this.active();
      const value = this.value();
      untracked(() => this.update(active, value));
    });
  }

  private update(active: boolean, value: number): void {
    this.stop();
    if (!active) {
      this.shownState.set(0);
      this.doneState.set(false);
      return;
    }
    this.doneState.set(false);
    this.counting = countUp({
      from: this.shownState(),
      to: value,
      durationMs: GAUGE_DURATION_MS,
      reducedMotion: !this.isBrowser || this.prefersReducedMotion(),
      onValue: v => this.shownState.set(v),
      onDone: () => this.doneState.set(true),
    });
  }

  private stop(): void {
    this.counting?.cancel();
    this.counting = null;
  }
}
