import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { ScreensOfficeMemo } from '../../../i18n/sections/screens-office.en';

/** One bar of the drawn waveform, in the units of the drawing (240 × 34). */
export interface MemoWaveBar {
  readonly x: number;
  readonly y: number;
  readonly height: number;
  /** Bars left of the play head are drawn in the accent: already heard. */
  readonly played: boolean;
}

/** Share of the recording already heard: the play head stands here. */
export const MEMO_PLAYED = 0.38;

/**
 * 44 bars of a spoken sentence: louder words, short pauses. Fixed and pure, so the
 * server and the browser draw the same wave.
 */
export function memoWave(count = 44, played = MEMO_PLAYED): MemoWaveBar[] {
  return Array.from({ length: count }, (_, i) => {
    const words = 0.3 + 0.7 * Math.abs(Math.sin(i / 3.1 + 0.4)) * (0.65 + 0.35 * Math.cos(i / 9));
    const grain = 0.6 + 0.4 * Math.abs(Math.sin(i * 2.3 + 1.1));
    const height = Math.max(4, 2 * Math.round(15 * words * grain));
    return { x: i * 5.5, y: (34 - height) / 2, height, played: i < Math.round(count * played) };
  });
}

const WAVE = memoWave();

/**
 * The side column of the office window: the voice note from the building site, its
 * player with the part already heard, the transcript, and three ticked lines on what
 * was made of it. Pin 1 sits on its head.
 *
 * Part of a picture: plain blocks, no headings or lists; the block gives the picture
 * its text alternative.
 */
@Component({
  selector: 'app-office-memo',
  templateUrl: './office-memo.html',
  styleUrl: './office-memo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficeMemo {
  readonly memo = input.required<ScreensOfficeMemo>();

  readonly bars = WAVE;
}
