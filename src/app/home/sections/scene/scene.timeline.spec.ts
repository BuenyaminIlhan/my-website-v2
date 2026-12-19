import { describe, it, expect } from 'vitest';
import { LAST_STEP, SCENE_TIMELINE, durationOf, stepAt, totalDurationMs } from './scene.timeline';

describe('SCENE_TIMELINE', () => {
  it('plans five steps in order, 15 to 20 seconds together', () => {
    expect(SCENE_TIMELINE.map(e => e.step)).toEqual([1, 2, 3, 4, 5]);
    expect(totalDurationMs()).toBeGreaterThanOrEqual(15_000);
    expect(totalDurationMs()).toBeLessThanOrEqual(20_000);
    expect(LAST_STEP).toBe(5);
    for (const entry of SCENE_TIMELINE) expect(durationOf(entry.step)).toBe(entry.durationMs);
  });

  it('says which step a point in time falls in, and how far in', () => {
    expect(stepAt(0)).toEqual({ step: 1, offsetMs: 0 });
    expect(stepAt(-5)).toEqual({ step: 1, offsetMs: 0 });
    expect(stepAt(3499)).toEqual({ step: 1, offsetMs: 3499 });
    expect(stepAt(3500)).toEqual({ step: 2, offsetMs: 0 });
    expect(stepAt(7000 + 4000 + 100)).toEqual({ step: 4, offsetMs: 100 });
    expect(stepAt(totalDurationMs() - 1).step).toBe(5);
    expect(stepAt(totalDurationMs())).toEqual({ step: 5, offsetMs: 3000 });
    expect(stepAt(1e9)).toEqual({ step: 5, offsetMs: 3000 });
  });
});
