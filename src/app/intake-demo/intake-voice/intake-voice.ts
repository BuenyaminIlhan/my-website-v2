import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { IntakeDemoText, IntakeNote } from '../../i18n/sections/intake-demo.en';

/** One bar of the waveform, in the units of the drawing (240 × 34). */
export interface IntakeWaveBar {
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

/**
 * 48 bars with a speech-like rise and fall. Fixed and pure, so the server and the
 * browser draw the same wave (the draft drew it with a seeded random, which is
 * replaced here by a second, faster sine).
 */
export function intakeWave(count = 48): IntakeWaveBar[] {
  return Array.from({ length: count }, (_, i) => {
    const envelope = 0.35 + 0.65 * Math.abs(Math.sin(i / 5.5)) * (0.6 + 0.4 * Math.sin(i / 13));
    const grain = 0.55 + 0.45 * Math.abs(Math.sin(i * 1.9 + 0.7));
    const height = Math.max(4, 2 * Math.round(15 * envelope * grain));
    return { x: i * 5, y: (34 - height) / 2, height };
  });
}

const WAVE = intakeWave();

/**
 * The incoming voice note: a player with its waveform, where it was spoken, and the
 * transcript, which comes in at steps 2 and 3. While the AI listens, the wave fills
 * from left to right (the stylesheet times it to the reading steps).
 *
 * Part of the demo's picture: no roles of its own (see IntakePaper).
 */
@Component({
  selector: 'app-intake-voice',
  templateUrl: './intake-voice.html',
  styleUrl: './intake-voice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'intake-col', '[class.is-on]': 'step() >= 0' },
})
export class IntakeVoice {
  readonly note = input.required<IntakeNote>();
  readonly text = input.required<IntakeDemoText>();
  readonly step = input.required<number>();
  readonly reading = input.required<boolean>();

  readonly bars = WAVE;

  /** Before the AI listens, the wave is grey; while it listens, it fills; after that it stays filled. */
  readonly waveState = computed<'rest' | 'play' | 'full'>(() => {
    if (this.reading()) return 'play';
    return this.step() >= 4 ? 'full' : 'rest';
  });
}
