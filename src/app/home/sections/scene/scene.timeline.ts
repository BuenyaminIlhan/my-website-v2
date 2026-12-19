import type { SceneTrade } from '../../../i18n/sections/scene.types';

export type SceneStepNumber = 1 | 2 | 3 | 4 | 5;

export interface SceneTimelineEntry {
  step: SceneStepNumber;
  /** How long the step stays, in milliseconds. The last one is how long the result is held in a video. */
  durationMs: number;
}

/**
 * The plan of the scene as data (concept of 2026-12-19, section 9): five steps, about 18
 * seconds. A visitor lingers on the last step; a video holds it for its duration.
 */
export const SCENE_TIMELINE: readonly SceneTimelineEntry[] = [
  { step: 1, durationMs: 3500 },
  { step: 2, durationMs: 3500 },
  { step: 3, durationMs: 4000 },
  { step: 4, durationMs: 4000 },
  { step: 5, durationMs: 3000 },
];

export const LAST_STEP: SceneStepNumber = 5;
export const DEFAULT_TRADE: SceneTrade = 'handwerk';
/** Share of the stage that must be visible before the scene starts, and below which it pauses. */
export const SCENE_THRESHOLD = 0.55;

/** The duration of one step. */
export function durationOf(step: SceneStepNumber): number {
  const entry = SCENE_TIMELINE.find(e => e.step === step);
  if (entry === undefined) throw new Error(`SCENE_TIMELINE has no step ${step}`);
  return entry.durationMs;
}

/** The whole plan in milliseconds. */
export function totalDurationMs(): number {
  return SCENE_TIMELINE.reduce((sum, e) => sum + e.durationMs, 0);
}

/**
 * The step shown at a point in time, and how far into it that is. At or after the end:
 * the last step, with its whole duration passed. Pure, so a video can seek frame by frame.
 */
export function stepAt(timeMs: number): { step: SceneStepNumber; offsetMs: number } {
  let rest = Math.max(0, timeMs);
  for (const entry of SCENE_TIMELINE) {
    if (rest < entry.durationMs) return { step: entry.step, offsetMs: rest };
    rest -= entry.durationMs;
  }
  return { step: LAST_STEP, offsetMs: durationOf(LAST_STEP) };
}
