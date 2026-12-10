import { describe, it, expect } from 'vitest';
import { CHECK_STEPS, CHECK_TIMELINE, FINAL_CUE } from './check-timeline';

describe('CHECK_TIMELINE', () => {
  it('is sorted by time', () => {
    const times = CHECK_TIMELINE.map(cue => cue.at);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it('has unique cue ids', () => {
    const ids = CHECK_TIMELINE.map(cue => cue.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('walks through the four steps in order, each once', () => {
    const order = CHECK_TIMELINE.map(cue => cue.step).filter((step, i, all) => step !== all[i - 1]);
    expect(order).toEqual([...CHECK_STEPS]);
  });

  it.each([
    ['read-start', 520],
    ['scan-beam', 1770],
    ['pages-read-line', 2020],
    ['services-line', 2870],
    ['area-line', 3470],
    ['measure-start', 3970],
    ['gauge-1', 4320],
    ['values-line', 6170],
    ['findings-start', 6470],
    ['found-line', 7120],
    ['assistant-start', 7470],
    ['ready', 8420],
    ['result', 8870],
  ])('fires %s at %i ms as in the design', (id, at) => {
    expect(CHECK_TIMELINE.find(cue => cue.id === id)?.at).toBe(at);
  });

  it('spaces the three gauges 200 ms apart and their verdicts 1.5 s later', () => {
    const at = (id: string) => CHECK_TIMELINE.find(cue => cue.id === id)?.at ?? NaN;
    expect([at('gauge-1'), at('gauge-2'), at('gauge-3')]).toEqual([4320, 4520, 4720]);
    expect([at('gauge-verdict-1'), at('gauge-verdict-2'), at('gauge-verdict-3')]).toEqual([5820, 6020, 6220]);
  });

  it('spaces the four finding tags 140 ms apart', () => {
    const tags = CHECK_TIMELINE.filter(cue => cue.id.startsWith('finding-')).map(cue => cue.at);
    expect(tags).toEqual([6620, 6760, 6900, 7040]);
  });

  it('lights the four highlights as in the prototype', () => {
    const highlights = CHECK_TIMELINE.filter(cue => cue.id.startsWith('highlight-')).map(cue => cue.at);
    expect(highlights).toEqual([2920, 3030, 3140, 3650]);
  });

  it('ends with the final cue', () => {
    expect(CHECK_TIMELINE[CHECK_TIMELINE.length - 1].id).toBe(FINAL_CUE);
  });
});
