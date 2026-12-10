import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import {
  ChangeDetectionStrategy,
  Component,
  EnvironmentInjector,
  PLATFORM_ID,
  createEnvironmentInjector,
  inject,
} from '@angular/core';
import { CHECK_REDUCED_MOTION, CheckFlow, CheckCueState } from './check-flow';
import { CHECK_STEPS, CHECK_TIMELINE, CheckCueId } from './check-timeline';
import { EXAMPLE_SITE } from './check-input';
import { MOTION_ATTRIBUTE, MotionPause } from '../motion/motion-pause';

const RUN_LENGTH = CHECK_TIMELINE[CHECK_TIMELINE.length - 1].at;

function reachedIds(cues: CheckCueState): CheckCueId[] {
  return CHECK_TIMELINE.filter(cue => cues[cue.id]).map(cue => cue.id);
}

const ALL_IDS = CHECK_TIMELINE.map(cue => cue.id);

describe('CheckFlow', () => {
  let reducedMotion: boolean;
  let flow: CheckFlow;

  beforeEach(() => {
    vi.useFakeTimers();
    reducedMotion = false;
    TestBed.configureTestingModule({
      providers: [CheckFlow, { provide: CHECK_REDUCED_MOTION, useValue: () => reducedMotion }],
    });
    flow = TestBed.inject(CheckFlow);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('paused by the visitor', () => {
    afterEach(() => document.documentElement.removeAttribute(MOTION_ATTRIBUTE));

    it('jumps a running example to its end at once and leaves no timer behind', () => {
      flow.start('');
      vi.advanceTimersByTime(RUN_LENGTH / 3);
      expect(flow.phase()).toBe('running');
      TestBed.inject(MotionPause).toggle();
      TestBed.tick();
      expect(flow.phase()).toBe('done');
      expect(reachedIds(flow.cues())).toEqual(ALL_IDS);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('leaves an idle console alone', () => {
      TestBed.inject(MotionPause).toggle();
      TestBed.tick();
      expect(flow.phase()).toBe('idle');
    });
  });

  describe('idle', () => {
    it('starts idle with no input, no step and nothing reached', () => {
      expect(flow.phase()).toBe('idle');
      expect(flow.input()).toBeNull();
      expect(flow.step()).toBeNull();
      expect(flow.stepIndex()).toBeNull();
      expect(reachedIds(flow.cues())).toEqual([]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('lists the four steps in order', () => {
      expect(flow.steps).toEqual(['read', 'measure', 'findings', 'assistant']);
    });

    it('has one flag for every cue of the timeline', () => {
      expect(Object.keys(flow.cues()).sort()).toEqual([...ALL_IDS].sort());
    });
  });

  describe('start', () => {
    it('moves from idle to running with the parsed input', () => {
      expect(flow.start('HTTPS://Beispiel.de/kontakt')).toBe(true);
      expect(flow.phase()).toBe('running');
      expect(flow.input()).toEqual({ kind: 'site', site: 'beispiel.de' });
    });

    it('uses the example site for an empty field', () => {
      flow.start('');
      expect(flow.input()).toEqual({ kind: 'example', site: EXAMPLE_SITE });
    });

    it('keeps a description as the input', () => {
      flow.start('Heizung und Bad in Siegburg');
      expect(flow.input()).toEqual({ kind: 'description', text: 'Heizung und Bad in Siegburg' });
    });

    it('has no step until the first cue', () => {
      flow.start('');
      vi.advanceTimersByTime(CHECK_TIMELINE[0].at - 1);
      expect(flow.step()).toBeNull();
      expect(flow.stepIndex()).toBeNull();
      expect(reachedIds(flow.cues())).toEqual([]);
    });

    it('ignores invalid input and stays idle', () => {
      expect(flow.start('Bad\nHeizung')).toBe(false);
      expect(flow.phase()).toBe('idle');
      expect(flow.input()).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is ignored while running', () => {
      flow.start('erste.de');
      vi.advanceTimersByTime(1000);
      const timers = vi.getTimerCount();
      const cues = flow.cues();

      expect(flow.start('zweite.de')).toBe(false);
      expect(flow.input()).toEqual({ kind: 'site', site: 'erste.de' });
      expect(flow.cues()).toBe(cues);
      expect(vi.getTimerCount()).toBe(timers);
    });

    it('begins a fresh run from done', () => {
      flow.start('erste.de');
      flow.skip();
      expect(flow.start('zweite.de')).toBe(true);
      expect(flow.phase()).toBe('running');
      expect(flow.input()).toEqual({ kind: 'site', site: 'zweite.de' });
      expect(reachedIds(flow.cues())).toEqual([]);
      expect(vi.getTimerCount()).toBe(CHECK_TIMELINE.length);
    });
  });

  describe('timeline', () => {
    it('reaches every cue exactly at its time, not earlier', () => {
      flow.start('');
      let elapsed = 0;
      for (const cue of CHECK_TIMELINE.slice(0, -1)) {
        vi.advanceTimersByTime(cue.at - 1 - elapsed);
        expect(flow.cues()[cue.id], `${cue.id} before ${cue.at} ms`).toBe(false);
        vi.advanceTimersByTime(1);
        elapsed = cue.at;
        expect(flow.cues()[cue.id], `${cue.id} at ${cue.at} ms`).toBe(true);
        expect(flow.phase()).toBe('running');
      }
    });

    it.each([
      [520, 'read', 0],
      [3969, 'read', 0],
      [3970, 'measure', 1],
      [6470, 'findings', 2],
      [7470, 'assistant', 3],
      [8869, 'assistant', 3],
    ] as const)('is in step %s ms -> %s (index %i)', (ms, step, index) => {
      flow.start('');
      vi.advanceTimersByTime(ms);
      expect(flow.step()).toBe(step);
      expect(flow.stepIndex()).toBe(index);
    });

    it('steps through all four steps in order', () => {
      flow.start('');
      const seen: (string | null)[] = [];
      for (let ms = 0; ms < RUN_LENGTH; ms += 10) {
        const step = flow.step();
        if (seen[seen.length - 1] !== step) seen.push(step);
        vi.advanceTimersByTime(10);
      }
      expect(seen).toEqual([null, ...CHECK_STEPS]);
    });

    it('is done at the final cue with every cue reached and no timers left', () => {
      flow.start('');
      vi.advanceTimersByTime(RUN_LENGTH - 1);
      expect(flow.phase()).toBe('running');
      expect(flow.cues().result).toBe(false);

      vi.advanceTimersByTime(1);
      expect(flow.phase()).toBe('done');
      expect(reachedIds(flow.cues())).toEqual(ALL_IDS);
      expect(flow.step()).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('keeps the input when done', () => {
      flow.start('beispiel.de');
      vi.runAllTimers();
      expect(flow.input()).toEqual({ kind: 'site', site: 'beispiel.de' });
    });
  });

  describe('skip', () => {
    it('goes from running straight to done with every cue reached', () => {
      flow.start('');
      vi.advanceTimersByTime(2000);
      flow.skip();
      expect(flow.phase()).toBe('done');
      expect(reachedIds(flow.cues())).toEqual(ALL_IDS);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('works before the first cue', () => {
      flow.start('');
      flow.skip();
      expect(flow.phase()).toBe('done');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('does nothing while idle', () => {
      flow.skip();
      expect(flow.phase()).toBe('idle');
      expect(reachedIds(flow.cues())).toEqual([]);
    });

    it('does nothing when done', () => {
      flow.start('');
      vi.runAllTimers();
      const cues = flow.cues();
      flow.skip();
      expect(flow.phase()).toBe('done');
      expect(flow.cues()).toBe(cues);
    });
  });

  describe('reset', () => {
    it('stops a run and returns to idle with nothing reached', () => {
      flow.start('beispiel.de');
      vi.advanceTimersByTime(4000);
      flow.reset();
      expect(flow.phase()).toBe('idle');
      expect(flow.input()).toBeNull();
      expect(flow.step()).toBeNull();
      expect(reachedIds(flow.cues())).toEqual([]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('lets no cue fire after a reset', () => {
      flow.start('');
      vi.advanceTimersByTime(600);
      flow.reset();
      vi.advanceTimersByTime(RUN_LENGTH * 2);
      expect(flow.phase()).toBe('idle');
      expect(reachedIds(flow.cues())).toEqual([]);
    });

    it('returns from done to idle', () => {
      flow.start('');
      flow.skip();
      flow.reset();
      expect(flow.phase()).toBe('idle');
      expect(reachedIds(flow.cues())).toEqual([]);
      expect(flow.input()).toBeNull();
    });

    it('is harmless while idle', () => {
      flow.reset();
      expect(flow.phase()).toBe('idle');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('allows a new run right after', () => {
      flow.start('');
      flow.reset();
      expect(flow.start('beispiel.de')).toBe(true);
      expect(flow.phase()).toBe('running');
    });
  });

  describe('reduced motion', () => {
    it('goes from idle straight to done without timers', () => {
      reducedMotion = true;
      expect(flow.start('beispiel.de')).toBe(true);
      expect(flow.phase()).toBe('done');
      expect(flow.input()).toEqual({ kind: 'site', site: 'beispiel.de' });
      expect(reachedIds(flow.cues())).toEqual(ALL_IDS);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('reads the preference at every start, not at construction', () => {
      const prefers = vi.fn(() => true);
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [CheckFlow, { provide: CHECK_REDUCED_MOTION, useValue: prefers }],
      });
      const fresh = TestBed.inject(CheckFlow);
      expect(prefers).not.toHaveBeenCalled();

      fresh.start('');
      expect(fresh.phase()).toBe('done');
      prefers.mockReturnValue(false);
      fresh.start('');
      expect(fresh.phase()).toBe('running');
      expect(prefers).toHaveBeenCalledTimes(2);
    });
  });

  describe('destroy', () => {
    function flowInOwnInjector(): { flow: CheckFlow; injector: EnvironmentInjector } {
      const injector = createEnvironmentInjector([CheckFlow], TestBed.inject(EnvironmentInjector));
      return { flow: injector.get(CheckFlow), injector };
    }

    it('cancels every pending timer', () => {
      const own = flowInOwnInjector();
      own.flow.start('');
      vi.advanceTimersByTime(1000);
      expect(vi.getTimerCount()).toBeGreaterThan(0);

      own.injector.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('ignores start after destroy', () => {
      const own = flowInOwnInjector();
      own.injector.destroy();
      expect(own.flow.start('')).toBe(false);
      expect(own.flow.phase()).toBe('idle');
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});

@Component({
  selector: 'app-check-flow-host',
  template: '',
  providers: [CheckFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class CheckFlowHost {
  readonly flow = inject(CheckFlow);
}

describe('CheckFlow provided by a component', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [{ provide: CHECK_REDUCED_MOTION, useValue: () => false }],
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('gives every component its own flow', () => {
    const first = TestBed.createComponent(CheckFlowHost).componentInstance.flow;
    const second = TestBed.createComponent(CheckFlowHost).componentInstance.flow;
    expect(first).not.toBe(second);

    first.start('');
    expect(first.phase()).toBe('running');
    expect(second.phase()).toBe('idle');
  });

  it('cancels the run when the component is destroyed', () => {
    const fixture = TestBed.createComponent(CheckFlowHost);
    const baseline = vi.getTimerCount();
    fixture.componentInstance.flow.start('');
    expect(vi.getTimerCount()).toBe(baseline + CHECK_TIMELINE.length);

    fixture.destroy();
    expect(vi.getTimerCount()).toBe(baseline);
  });
});

describe('CHECK_REDUCED_MOTION default', () => {
  const original = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', { value: original, configurable: true, writable: true });
  });

  function stubMatchMedia(matches: boolean) {
    const matchMedia = vi.fn((query: string) => ({ matches, media: query }) as MediaQueryList);
    Object.defineProperty(window, 'matchMedia', { value: matchMedia, configurable: true, writable: true });
    return matchMedia;
  }

  it('follows the reduced motion media query in the browser', () => {
    const matchMedia = stubMatchMedia(true);
    const prefers = TestBed.inject(CHECK_REDUCED_MOTION);
    expect(matchMedia).not.toHaveBeenCalled();
    expect(prefers()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  });

  it('is false when the visitor does not ask for reduced motion', () => {
    stubMatchMedia(false);
    expect(TestBed.inject(CHECK_REDUCED_MOTION)()).toBe(false);
  });

  it('is false when the browser has no matchMedia', () => {
    Object.defineProperty(window, 'matchMedia', { value: undefined, configurable: true, writable: true });
    expect(TestBed.inject(CHECK_REDUCED_MOTION)()).toBe(false);
  });

  it('is false on the server without touching the window', () => {
    const matchMedia = stubMatchMedia(true);
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(TestBed.inject(CHECK_REDUCED_MOTION)()).toBe(false);
    expect(matchMedia).not.toHaveBeenCalled();
  });
});
