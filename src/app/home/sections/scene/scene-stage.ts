import {
  ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, output, signal,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { onMotionSwitch } from '../../../motion/motion-pause';
import { sceneDe } from '../../../i18n/sections/scene.de';
import { sceneTr } from '../../../i18n/sections/scene.tr';
import { SCENE_ICONS, SCENE_TRADES, SceneTrade } from '../../../i18n/sections/scene.types';
import {
  DEFAULT_TRADE, LAST_STEP, SCENE_THRESHOLD, SceneStepNumber, durationOf,
} from './scene.timeline';

/** What the stage runs in. `capture` is the camera of the video route: no controls, starts at once, ends with a mark. `manual` is the same stand driven by the recorder frame by frame: no timer at all, the step is set from outside (showStep). */
export type SceneMode = 'live' | 'capture' | 'manual';

/**
 * The scene "from paper chaos to one place" (concept of 2026-12-19, section 9): seven
 * pieces of paper and messages lie around, three belong together, they become one case
 * card, office and team see the same state, the result counts the cases.
 *
 * One attribute (`data-step`) drives every picture; positions, flights and staggers are in
 * the stylesheet, nothing is measured or set inline. The steps follow SCENE_TIMELINE. The
 * run starts once when 55 % of the stage is in view, pauses outside the view and under the
 * motion switch, and with reduced motion it shows the last step at once and starts no timer.
 *
 * Loaded lazily (`@defer`) by HomeScene, so the home page does not carry it until it nears.
 */
@Component({
  selector: 'app-scene-stage',
  imports: [RouterLink],
  templateUrl: './scene-stage.html',
  styleUrl: './scene-stage.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SceneStage {
  protected readonly lang = inject(LangService);
  readonly mode = input<SceneMode>('live');
  readonly initialTrade = input<SceneTrade>(DEFAULT_TRADE);
  /** Shows the last card of a video (logo, sentence, address) over the stage. */
  readonly ended = input(false);
  /** The step changed (the shell marks it in the list of the five texts). */
  readonly stepChange = output<SceneStepNumber>();
  /** The last step has been held for its whole time (capture mode only). */
  readonly done = output<void>();

  readonly text = computed(() => (this.lang.current() === 'tr' ? sceneTr : sceneDe));
  readonly trades = SCENE_TRADES;
  readonly icons = SCENE_ICONS;
  readonly step = signal<SceneStepNumber>(1);
  readonly playing = signal(false);
  readonly trade = signal<SceneTrade>(DEFAULT_TRADE);
  readonly tradeText = computed(() => this.text().trades[this.trade()]);
  readonly stepText = computed(() => this.text().steps[this.step() - 1]);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly reduced = inject(REDUCED_MOTION);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private startedAt = 0;
  private remainingMs = 0;
  private started = false;
  private pausedByVisitor = false;
  private inView = false;
  private observer: IntersectionObserver | null = null;

  constructor() {
    // Browser only: afterNextRender never runs on the server.
    afterNextRender(() => {
      this.trade.set(this.initialTrade());
      if (this.mode() === 'capture') this.begin();
      else if (this.mode() === 'live') this.watch();
    });
    onMotionSwitch(paused => { if (paused) this.finishAtOnce(); });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** Sets the step from outside, for the recorder: no timer is involved. */
  showStep(step: SceneStepNumber): void {
    this.show(step);
  }

  /** The visitor pressed "Zurück". Goes back one step and keeps the run paused. */
  prev(): void {
    this.hold();
    this.show(Math.max(1, this.step() - 1) as SceneStepNumber);
  }

  /** The visitor pressed "Weiter". */
  next(): void {
    this.hold();
    this.show(Math.min(LAST_STEP, this.step() + 1) as SceneStepNumber);
  }

  /** "Abspielen" and "Pause" are one button. From the last step, play starts again from the first. */
  toggle(): void {
    if (this.playing()) {
      this.pausedByVisitor = true;
      this.pause();
      return;
    }
    this.pausedByVisitor = false;
    this.started = true;
    if (this.step() === LAST_STEP) this.show(1);
    this.play();
  }

  /** A new trade: back to step one with the other contents, and runs again unless the visitor paused. */
  chooseTrade(trade: SceneTrade): void {
    if (trade === this.trade()) return;
    this.trade.set(trade);
    this.pause();
    this.show(1);
    if (!this.pausedByVisitor && !this.reduced()) this.play();
  }

  private begin(): void {
    if (this.reduced()) {
      this.show(LAST_STEP);
      return;
    }
    this.started = true;
    this.play();
  }

  /** The one automatic start, then pausing and resuming with the view. */
  private watch(): void {
    if (this.reduced()) {
      this.show(LAST_STEP);
      return;
    }
    const view = this.doc.defaultView;
    if (!view || typeof view.IntersectionObserver !== 'function') {
      this.show(LAST_STEP);
      return;
    }
    this.observer = new view.IntersectionObserver(entries => {
      const entry = entries.at(-1);
      this.inView = !!entry?.isIntersecting && entry.intersectionRatio >= SCENE_THRESHOLD;
      if (!this.inView) {
        this.pause();
      } else if (!this.pausedByVisitor && !this.reduced() && (!this.started || this.step() < LAST_STEP)) {
        this.started = true;
        this.play();
      }
    }, { threshold: [0, SCENE_THRESHOLD] });
    this.observer.observe(this.host.nativeElement);
  }

  private show(step: SceneStepNumber): void {
    this.step.set(step);
    this.remainingMs = durationOf(step);
    this.stepChange.emit(step);
  }

  private play(): void {
    this.clearTimer();
    if (this.remainingMs <= 0) this.remainingMs = durationOf(this.step());
    this.playing.set(true);
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.advance(), this.remainingMs);
  }

  private pause(): void {
    if (this.timer !== null) this.remainingMs = Math.max(0, this.remainingMs - (Date.now() - this.startedAt));
    this.clearTimer();
    this.playing.set(false);
  }

  /** The visitor takes control: whatever runs stops. */
  private hold(): void {
    this.pausedByVisitor = true;
    this.pause();
  }

  private advance(): void {
    this.timer = null;
    if (this.step() < LAST_STEP) {
      this.show((this.step() + 1) as SceneStepNumber);
      if (this.step() < LAST_STEP || this.mode() === 'capture') this.play();
      else this.playing.set(false);
      return;
    }
    this.playing.set(false);
    this.done.emit();
  }

  /** Reduced motion or the motion switch: the result at once, no timer. */
  private finishAtOnce(): void {
    this.pause();
    this.show(LAST_STEP);
  }

  private clearTimer(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }

  private stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.clearTimer();
  }
}
