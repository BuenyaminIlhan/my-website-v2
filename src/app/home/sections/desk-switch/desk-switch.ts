import { ChangeDetectionStrategy, Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Reveal } from '../../../motion/reveal/reveal';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { sectionText } from '../../../i18n/sections/section-text';
import { deskSwitchDe } from '../../../i18n/sections/desk-switch.de';
import { deskSwitchEn } from '../../../i18n/sections/desk-switch.en';

/** "heute": the messy desk. "mit": the ordered list. */
export type DeskMode = 'heute' | 'mit';

/** Row each note flies to, in note order (the prototype's data-to). The stylesheet reads it. */
export const NOTE_TARGETS = [2, 0, 2, 1, 3] as const;
/** The one row that is still waiting (amber dot instead of a check mark). */
export const PENDING_ROW = 1;
/** Share of the desk that must be visible before the one automatic switch. */
export const AUTO_THRESHOLD = 0.55;
/** Pause after the desk came into view, so the visitor sees the mess first. */
export const AUTO_DELAY_MS = 1100;
/** Pressing "Mit Softlyx" again replays the flight: back to the desk, then this long until it sorts again. */
export const REPLAY_DELAY_MS = 900;

/**
 * Section 01 of the new home page: five notes on a desk that sort themselves into an
 * ordered list when the visitor switches the view.
 *
 * The whole change is one data-mode attribute on the desk; every position, target and
 * stagger lives in the stylesheet, so nothing is measured and nothing is set inline.
 * `mode` is the visitor's choice (aria-pressed, what assistive tech sees); `view` is
 * what the desk shows, which differs from `mode` only for the short replay.
 */
@Component({
  selector: 'app-home-desk-switch',
  imports: [Reveal],
  templateUrl: './desk-switch.html',
  styleUrl: './desk-switch.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeDeskSwitch {
  readonly text = sectionText({ de: deskSwitchDe, en: deskSwitchEn });
  readonly targets = NOTE_TARGETS;
  readonly pendingRow = PENDING_ROW;

  readonly mode = signal<DeskMode>('heute');
  readonly view = signal<DeskMode>('heute');
  /**
   * True once the component runs in the browser. Until then (prerendered HTML, no
   * script) both parts stay exposed to assistive tech; afterwards only the shown one.
   */
  readonly live = signal(false);

  private readonly desk = viewChild.required<ElementRef<HTMLElement>>('desk');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private touched = false;
  private observer: IntersectionObserver | null = null;
  private autoTimer: ReturnType<typeof setTimeout> | null = null;
  private replayTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Browser only: afterNextRender never runs on the server.
    afterNextRender(() => {
      this.live.set(true);
      this.watch();
    });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  /** The visitor pressed one of the two buttons (click, Enter or Space). */
  choose(mode: DeskMode): void {
    this.touched = true;
    this.cancelAuto();
    this.clearReplay();
    if (mode === 'mit' && this.view() === 'mit' && !this.prefersReducedMotion()) {
      this.replay();
      return;
    }
    this.mode.set(mode);
    this.view.set(mode);
  }

  /** aria-hidden for the notes (hidden in "mit") and the list (hidden in "heute"), only once live. */
  hiddenFor(part: DeskMode): 'true' | null {
    return this.live() && this.mode() !== part ? 'true' : null;
  }

  /**
   * The one automatic switch from "heute" to "mit". The observer keeps watching until
   * the switch has happened or became unnecessary: the pause runs only while enough of
   * the desk is in view, leaving the view cancels it and coming back starts it again.
   */
  private watch(): void {
    const view = this.doc.defaultView;
    if (this.prefersReducedMotion() || !view || typeof view.IntersectionObserver !== 'function') return;
    this.observer = new view.IntersectionObserver(entries => {
      const entry = entries.at(-1);
      // isIntersecting is true for any overlap, so the ratio decides what counts as "in view".
      if (!entry?.isIntersecting || entry.intersectionRatio < AUTO_THRESHOLD) {
        this.clearAutoTimer();
        return;
      }
      if (this.touched || this.prefersReducedMotion()) {
        this.cancelAuto();
        return;
      }
      if (this.autoTimer === null) this.autoTimer = setTimeout(() => this.autoSwitch(), AUTO_DELAY_MS);
    }, { threshold: AUTO_THRESHOLD });
    this.observer.observe(this.desk().nativeElement);
  }

  /** The pause is over. Skipped for good when the visitor works inside the section at this moment. */
  private autoSwitch(): void {
    this.autoTimer = null;
    const skip = this.touched || this.prefersReducedMotion() || this.host.nativeElement.contains(this.doc.activeElement);
    this.cancelAuto();
    if (skip) return;
    this.mode.set('mit');
    this.view.set('mit');
  }

  private replay(): void {
    this.view.set('heute');
    this.replayTimer = setTimeout(() => {
      this.replayTimer = null;
      this.view.set('mit');
    }, REPLAY_DELAY_MS);
  }

  /** Ends the observer and the pending automatic switch; it never comes back. */
  private cancelAuto(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.clearAutoTimer();
  }

  private clearAutoTimer(): void {
    if (this.autoTimer !== null) clearTimeout(this.autoTimer);
    this.autoTimer = null;
  }

  private clearReplay(): void {
    if (this.replayTimer !== null) clearTimeout(this.replayTimer);
    this.replayTimer = null;
  }

  private stop(): void {
    this.cancelAuto();
    this.clearReplay();
  }
}
