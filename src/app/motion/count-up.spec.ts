import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { COUNT_UP_STEP_MS, CountUpOptions, countUp, easeOutQuart } from './count-up';

describe('easeOutQuart', () => {
  it('starts at 0, ends at 1 and clamps outside', () => {
    expect(easeOutQuart(0)).toBe(0);
    expect(easeOutQuart(1)).toBe(1);
    expect(easeOutQuart(-3)).toBe(0);
    expect(easeOutQuart(7)).toBe(1);
  });

  it('is front-loaded: more than half done at the halfway point', () => {
    expect(easeOutQuart(0.5)).toBeCloseTo(0.9375, 5);
  });
});

describe('countUp', () => {
  let values: number[];
  let done: number;

  const run = (options: Partial<CountUpOptions> = {}) =>
    countUp({
      to: 80,
      durationMs: 1000,
      onValue: v => values.push(v),
      onDone: () => (done += 1),
      ...options,
    });

  beforeEach(() => {
    vi.useFakeTimers();
    values = [];
    done = 0;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts at the start value, rises, and ends exactly on the target', () => {
    run();
    expect(values).toEqual([0]);
    vi.advanceTimersByTime(1000 + COUNT_UP_STEP_MS);
    expect(values[values.length - 1]).toBe(80);
    expect(values.every((v, i) => i === 0 || v >= values[i - 1])).toBe(true);
    expect(values.every(Number.isInteger)).toBe(true);
    expect(done).toBe(1);
  });

  it('eases out: far along early, slowing at the end', () => {
    run();
    vi.advanceTimersByTime(500);
    expect(values[values.length - 1]).toBeGreaterThan(65);
  });

  it('finishes once, emits nothing after the target and leaves no timer behind', () => {
    run();
    vi.advanceTimersByTime(5000);
    expect(values[values.length - 1]).toBe(80);
    expect(done).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
    const total = values.length;
    vi.advanceTimersByTime(5000);
    expect(values).toHaveLength(total);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('can count from a given value and downwards', () => {
    run({ from: 90, to: 10 });
    vi.advanceTimersByTime(2000);
    expect(values[0]).toBe(90);
    expect(values[values.length - 1]).toBe(10);
    expect(values.every((v, i) => i === 0 || v <= values[i - 1])).toBe(true);
  });

  it('stops on cancel: no more values, no done, no timer', () => {
    const handle = run();
    vi.advanceTimersByTime(200);
    const seen = values.length;
    handle.cancel();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(5000);
    expect(values).toHaveLength(seen);
    expect(done).toBe(0);
    handle.cancel();
  });

  it('jumps to the target at once when motion is reduced', () => {
    run({ reducedMotion: true });
    expect(values).toEqual([80]);
    expect(done).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('jumps at once for a zero duration or when already there', () => {
    run({ durationMs: 0 });
    run({ from: 80 });
    expect(values).toEqual([80, 80]);
    expect(done).toBe(2);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('runs two counters independently', () => {
    const other: number[] = [];
    const first = run();
    countUp({ to: 5, durationMs: 100, onValue: v => other.push(v) });
    first.cancel();
    vi.advanceTimersByTime(1000);
    expect(other[other.length - 1]).toBe(5);
    expect(values).toEqual([0]);
  });
});
