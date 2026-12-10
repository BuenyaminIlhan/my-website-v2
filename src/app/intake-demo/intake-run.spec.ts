import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { IntakeRun } from './intake-run';
import { FLOW_IDS, FLOW_TIMING, isReading, lastStep, phaseOf, readingMs } from './intake-flow';

describe('intake flow timing', () => {
  it.each(FLOW_IDS)('gives %s four phases in order, inside its steps', (flow) => {
    const { delays, phases, reading } = FLOW_TIMING[flow];
    expect([...phases].sort((a, b) => a - b)).toEqual([...phases]);
    expect(phases[0]).toBe(0);
    expect(phases[3]).toBe(lastStep(flow));
    expect(reading[0]).toBeLessThan(reading[1]);
    expect(reading[1]).toBeLessThanOrEqual(delays.length - 1);
  });

  it('names the phase and the reading of a step', () => {
    expect(phaseOf('invoice', -1)).toBe(-1);
    expect(phaseOf('invoice', 0)).toBe(0);
    expect(phaseOf('invoice', 1)).toBe(1);
    expect(phaseOf('invoice', 5)).toBe(2);
    expect(phaseOf('invoice', 9)).toBe(3);
    expect(isReading('note', 0)).toBe(false);
    expect(isReading('note', 3)).toBe(true);
    expect(isReading('note', 4)).toBe(false);
  });

  it('lets the voice note play for as long as the AI reads it', () => {
    // The stylesheet of the voice note runs its wave over exactly this time (3.4s).
    expect(readingMs('note')).toBe(3400);
  });
});

describe('IntakeRun', () => {
  let moving: boolean;
  let run: IntakeRun;

  beforeEach(() => {
    vi.useFakeTimers();
    moving = true;
    run = new IntakeRun(() => moving);
  });

  afterEach(() => {
    run.destroy();
    vi.useRealTimers();
  });

  /** Steps reached while the flow plays to its end, one entry per change. */
  const stepsOf = (): number[] => {
    const seen: number[] = [run.step()];
    for (let guard = 0; run.running() && guard < 50; guard++) {
      vi.advanceTimersToNextTimer();
      seen.push(run.step());
    }
    return seen;
  };

  it('starts finished: the first flow of the first kind of business, as prerendered', () => {
    expect(run.trade()).toBe('handwerk');
    expect(run.flow()).toBe('invoice');
    expect(run.step()).toBe(lastStep('invoice'));
    expect(run.done()).toBe(true);
    expect(run.running()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('plays every step of the flow in order, each after its own pause', () => {
    run.play();
    expect(run.step()).toBe(-1);
    expect(run.running()).toBe(true);
    expect(run.done()).toBe(false);
    const { delays } = FLOW_TIMING.invoice;
    vi.advanceTimersByTime(delays[0] - 1);
    expect(run.step()).toBe(-1);
    vi.advanceTimersByTime(1);
    expect(run.step()).toBe(0);
    expect(run.phase()).toBe(0);
    vi.advanceTimersByTime(delays[1]);
    expect(run.step()).toBe(1);
    expect(run.phase()).toBe(1);
    expect(run.reading()).toBe(true);
    expect(stepsOf()).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(run.done()).toBe(true);
    expect(run.running()).toBe(false);
    expect(run.reading()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps one timer at a time', () => {
    run.play();
    for (let i = 0; i < 5; i++) {
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersToNextTimer();
    }
  });

  it('restarts with the chosen flow when the flow changes', () => {
    run.play();
    vi.advanceTimersByTime(3000);
    run.choose('note');
    expect(run.flow()).toBe('note');
    expect(run.step()).toBe(-1);
    expect(vi.getTimerCount()).toBe(1);
    expect(stepsOf()).toEqual([-1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('restarts the chosen flow when the kind of business changes', () => {
    run.choose('request');
    vi.advanceTimersByTime(2000);
    run.select('kurier');
    expect(run.trade()).toBe('kurier');
    expect(run.flow()).toBe('request');
    expect(run.step()).toBe(-1);
    expect(stepsOf().at(-1)).toBe(lastStep('request'));
  });

  it('plays again from the start after it finished', () => {
    run.play();
    vi.runAllTimers();
    expect(run.done()).toBe(true);
    run.play();
    expect(run.step()).toBe(-1);
    expect(run.running()).toBe(true);
  });

  it('stands finished at once when motion is not allowed, also after a choice', () => {
    moving = false;
    run.play();
    expect(run.done()).toBe(true);
    expect(run.running()).toBe(false);
    run.choose('note');
    expect(run.step()).toBe(lastStep('note'));
    run.select('buero');
    expect(run.step()).toBe(lastStep('note'));
    expect(vi.getTimerCount()).toBe(0);
  });

  it('asks at every start, so pausing motion between two starts counts', () => {
    run.play();
    expect(run.running()).toBe(true);
    moving = false;
    run.play();
    expect(run.done()).toBe(true);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('jumps to the end when finished from outside and leaves no timer', () => {
    run.choose('request');
    vi.advanceTimersByTime(1500);
    run.finish();
    expect(run.step()).toBe(lastStep('request'));
    expect(run.running()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(20_000);
    expect(run.step()).toBe(lastStep('request'));
  });

  it('clears its timer when destroyed', () => {
    run.play();
    expect(vi.getTimerCount()).toBe(1);
    run.destroy();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(20_000);
    expect(run.step()).toBe(-1);
  });
});
