import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { onMotionSwitch } from '../../../motion/motion-pause';
import { sectionText } from '../../../i18n/sections/section-text';
import { voiceNoteDe } from '../../../i18n/sections/voice-note.de';
import { voiceNoteEn } from '../../../i18n/sections/voice-note.en';
import { voiceNoteTr } from '../../../i18n/sections/voice-note.tr';

/**
 * idle: placeholder, grey wave. playing: the wave lights up. writing: the draft
 * builds up. done: the finished draft stands there.
 */
export type VoiceState = 'idle' | 'playing' | 'writing' | 'done';

export const WAVE_BAR_COUNT = 48;
/** Bar geometry in SVG units; the stylesheet scales the drawing to its box. */
export const WAVE_HEIGHT = 36;
export const WAVE_BAR_WIDTH = 4;
const WAVE_BAR_GAP = 3;
export const WAVE_WIDTH = WAVE_BAR_COUNT * (WAVE_BAR_WIDTH + WAVE_BAR_GAP) - WAVE_BAR_GAP;

/** The bars light up over this long. Keep in step with the voice-lit animation in the stylesheet. */
export const WAVE_MS = 1700;
/** The draft starts this long after the press: the wave has run through and rests a moment. */
export const DRAFT_START_MS = 1850;
/** One letter of the draft title per step. */
export const TYPE_STEP_MS = 26;
/** Pause between the typed title and the first line of the draft. */
export const FIRST_LINE_MS = 180;
/** The lines of the draft come in one after the other at this pace. */
export const LINE_STEP_MS = 380;
/** After the last line has come in, the button changes once its wipe has run. */
export const DONE_PAUSE_MS = LINE_STEP_MS + 400;
/** Three positions and two foot lines. */
export const DRAFT_LINE_COUNT = 5;

/** One bar of the waveform as SVG attributes. */
export interface WaveBar {
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

/**
 * The relative heights of the bars (0.18 to 1), the formula of the prototype. Pure and
 * deterministic, so the server and the browser draw the same wave.
 */
export function waveHeights(count = WAVE_BAR_COUNT): number[] {
  return Array.from({ length: count }, (_, i) => {
    const shape = Math.abs(Math.sin(i * 0.55) * Math.cos(i * 0.21 + 1.3));
    const grain = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.7));
    return 0.18 + 0.82 * shape * grain;
  });
}

/** Turns relative heights into bars centred on the middle line of the drawing. */
export function waveBars(heights: readonly number[]): WaveBar[] {
  const round = (value: number): number => Math.round(value * 100) / 100;
  return heights.map((relative, i) => {
    const height = round(relative * WAVE_HEIGHT);
    return { x: i * (WAVE_BAR_WIDTH + WAVE_BAR_GAP), y: round((WAVE_HEIGHT - height) / 2), height };
  });
}

/**
 * The voice note example: a spoken note turns into a draft quote. A fixed sequence;
 * no audio plays, nothing is recorded or sent.
 *
 * The whole look follows one data-state attribute on the frame. The prerendered HTML
 * carries the complete draft; the stylesheet keeps it hidden behind the placeholder
 * while the state is idle, unless the browser runs no script at all. Timers only exist
 * after a press, so nothing runs on the server.
 */
@Component({
  selector: 'app-home-voice-note',
  imports: [Reveal],
  templateUrl: './voice-note.html',
  styleUrl: './voice-note.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeVoiceNote {
  readonly text = sectionText({ de: voiceNoteDe, en: voiceNoteEn, tr: voiceNoteTr });
  readonly bars = waveBars(waveHeights());
  readonly barWidth = WAVE_BAR_WIDTH;
  readonly viewBox = `0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`;

  readonly state = signal<VoiceState>('idle');
  /** Letters of the title typed so far; only read while writing. */
  private readonly typed = signal(0);
  /** Lines of the draft that have come in; only read while writing. */
  private readonly linesIn = signal(0);
  /** Finished runs. Keys the node in the status region, so every result is announced anew. */
  readonly runs = signal(0);

  /** True while the sequence runs: presses are ignored and the button says so. */
  readonly busy = computed(() => this.state() === 'playing' || this.state() === 'writing');
  readonly typing = computed(() => this.state() === 'writing' && this.typed() < this.text().draftTitle.length);
  readonly shownTitle = computed(() => this.text().draftTitle.slice(0, this.typed()));
  readonly buttonLabel = computed(() => (this.state() === 'done' ? this.text().buttonAgain : this.text().button));
  /** What the status region says: nothing at first, a short note while running, the result at the end. */
  readonly announcement = computed(() => {
    const text = this.text();
    if (this.state() === 'idle') return '';
    if (this.state() === 'done') return `${text.announceDone} ${text.draftTitle}.`;
    return text.announceRunning;
  });

  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
    // Pausing motion in the footer while the example plays shows the finished draft.
    onMotionSwitch(paused => {
      if (paused && this.busy()) this.finish();
    });
  }

  /** Whether line `index` (0 to 4) of the draft is uncovered. */
  lineIn(index: number): boolean {
    return this.state() !== 'writing' || index < this.linesIn();
  }

  /** The button (click, Enter or Space). Ignored while the sequence runs. */
  play(): void {
    if (this.busy()) return;
    this.cancel();
    if (this.prefersReducedMotion()) {
      this.finish();
      return;
    }
    this.typed.set(0);
    this.linesIn.set(0);
    this.state.set('playing');
    this.after(DRAFT_START_MS, () => this.startWriting());
  }

  private startWriting(): void {
    this.state.set('writing');
    this.typeStep();
  }

  private typeStep(): void {
    const next = this.typed() + 1;
    this.typed.set(next);
    if (next < this.text().draftTitle.length) {
      this.after(TYPE_STEP_MS, () => this.typeStep());
      return;
    }
    this.after(FIRST_LINE_MS, () => this.showLine());
  }

  private showLine(): void {
    const next = this.linesIn() + 1;
    this.linesIn.set(next);
    if (next < DRAFT_LINE_COUNT) {
      this.after(LINE_STEP_MS, () => this.showLine());
      return;
    }
    this.after(DONE_PAUSE_MS, () => this.finish());
  }

  private finish(): void {
    this.cancel();
    this.typed.set(this.text().draftTitle.length);
    this.linesIn.set(DRAFT_LINE_COUNT);
    this.runs.update(n => n + 1);
    this.state.set('done');
  }

  /** One timer at a time: every step schedules the next one. */
  private after(ms: number, step: () => void): void {
    this.timer = setTimeout(() => {
      this.timer = null;
      step();
    }, ms);
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
