import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RingGauge } from '../../shared/ring-gauge/ring-gauge';
import { CheckAssistant } from '../check-assistant/check-assistant';
import { CheckHandoff } from '../check-handoff/check-handoff';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { sectionText } from '../../i18n/sections/section-text';
import { checkResultDe } from '../../i18n/sections/check-result.de';
import { checkResultEn } from '../../i18n/sections/check-result.en';
import { checkResultTr } from '../../i18n/sections/check-result.tr';
import { CHECK_EXAMPLE_SCORES } from '../check-example';

/** The gauges start one after another (prototype: 250 ms, then 140 ms apart). */
const GAUGE_FIRST_MS = 250;
const GAUGE_STEP_MS = 140;

/**
 * The result of the example run: three ring gauges and four findings as cards, each
 * with one tip. It goes into the frame's `[data-slot="result"]` and reads only fixed
 * data (CHECK_EXAMPLE_SCORES and the text files), nothing from the visitor.
 *
 * Motion: the cards come in one after another through a CSS animation of transform
 * and opacity; their place is reserved from the start, so nothing shifts. The gauges
 * are switched on one after another after the first render and fill then. With
 * reduced motion the animation is off and the gauges switch on at once. The two empty
 * slots after the findings are for the assistant and the next step.
 */
@Component({
  selector: 'app-check-result',
  imports: [RingGauge, CheckAssistant, CheckHandoff],
  templateUrl: './check-result.html',
  styleUrl: './check-result.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckResult {
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly timers: ReturnType<typeof setTimeout>[] = [];

  protected readonly text = sectionText({ de: checkResultDe, en: checkResultEn, tr: checkResultTr });
  protected readonly scores = CHECK_EXAMPLE_SCORES;
  /** Per gauge: switched on yet. On the server all are on, so the values are in the markup. */
  protected readonly active = signal<boolean[]>(CHECK_EXAMPLE_SCORES.map(() => !this.isBrowser));

  constructor() {
    inject(DestroyRef).onDestroy(() => this.timers.forEach(clearTimeout));
    afterNextRender(() => this.activateGauges());
  }

  protected cardNumber(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  private activateGauges(): void {
    if (!this.isBrowser) return;
    const reduced = this.prefersReducedMotion();
    this.active.set(this.scores.map(() => false));
    this.scores.forEach((_, index) => {
      const turnOn = () => this.active.update(list => list.map((on, i) => on || i === index));
      if (reduced) turnOn();
      else this.timers.push(setTimeout(turnOn, GAUGE_FIRST_MS + index * GAUGE_STEP_MS));
    });
  }
}
