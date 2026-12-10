import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import { FRAME_SCHEDULER, FrameScheduler, SignalLines } from './signal-lines';
import { REDUCED_MOTION } from '../reduced-motion';
import { MOTION_ATTRIBUTE, MotionPause } from '../motion-pause';
import { LINES_NARROW, LINES_WIDE } from './signal-field';
import { host } from '../../../testing/fixture';
import { IntersectionObserverStub, stubIntersectionObserver } from '../../../testing/browser-stubs';

/** Frame scheduler that only runs when the test says so, one round at a time. */
function stubFrames() {
  const pending = new Map<number, FrameRequestCallback>();
  let next = 0;
  const request = vi.fn((cb: FrameRequestCallback) => {
    next += 1;
    pending.set(next, cb);
    return next;
  });
  const cancel = vi.fn((id: number) => {
    pending.delete(id);
  });
  return {
    request,
    cancel,
    scheduler: { request, cancel } satisfies FrameScheduler,
    get pending() {
      return pending.size;
    },
    run(timestamp: number) {
      const round = [...pending.values()];
      pending.clear();
      round.forEach(cb => cb(timestamp));
    },
  };
}

/** ResizeObserver with a hand-driven notification. */
function stubResizeObserver() {
  const instances: FakeResizeObserver[] = [];
  class FakeResizeObserver {
    readonly observed = new Set<Element>();
    disconnected = false;
    constructor(private readonly callback: ResizeObserverCallback) {
      instances.push(this);
    }
    observe(el: Element) {
      this.observed.add(el);
    }
    unobserve(el: Element) {
      this.observed.delete(el);
    }
    disconnect() {
      this.disconnected = true;
      this.observed.clear();
    }
    notify() {
      this.callback([], this);
    }
  }
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  return instances;
}

/** matchMedia whose "change" listeners the test can fire. */
function stubMotionQuery() {
  const listeners = new Set<() => void>();
  const query = {
    matches: false,
    addEventListener: vi.fn((_: string, l: () => void) => listeners.add(l)),
    removeEventListener: vi.fn((_: string, l: () => void) => listeners.delete(l)),
  };
  const matchMedia = vi.fn(() => query as unknown as MediaQueryList);
  Object.defineProperty(window, 'matchMedia', { value: matchMedia, configurable: true, writable: true });
  return { query, matchMedia, listeners, fire: () => listeners.forEach(l => l()) };
}

function fakeContext() {
  const names = ['clearRect', 'setTransform', 'beginPath', 'moveTo', 'lineTo', 'stroke', 'fillRect', 'arc', 'fill'];
  return Object.fromEntries(names.map(n => [n, vi.fn()])) as Record<string, ReturnType<typeof vi.fn>>;
}

const rect = (x: number, y: number, width: number, height: number) =>
  ({ x, y, left: x, top: y, width, height, right: x + width, bottom: y + height }) as DOMRect;

describe('SignalLines', () => {
  let fixture: ComponentFixture<SignalLines>;
  let reduced: boolean;
  let hidden: boolean;
  let ctx: ReturnType<typeof fakeContext>;
  let frames: ReturnType<typeof stubFrames>;
  let resize: ReturnType<typeof stubResizeObserver>;
  let io: IntersectionObserverStub;
  let motion: ReturnType<typeof stubMotionQuery>;
  let getContext: ReturnType<typeof vi.spyOn>;
  let contextAvailable: boolean;
  let canvasBox: DOMRect;
  let target: HTMLElement;
  const originalMatchMedia = window.matchMedia;

  /** `realMotion`: the shared REDUCED_MOTION token, so the footer switch counts. */
  const create = (platform?: string, realMotion = false) => {
    TestBed.configureTestingModule({
      providers: [
        ...(realMotion ? [] : [{ provide: REDUCED_MOTION, useValue: () => reduced }]),
        { provide: FRAME_SCHEDULER, useValue: frames.scheduler },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    fixture = TestBed.createComponent(SignalLines);
    fixture.componentRef.setInput('target', target);
    fixture.detectChanges();
  };
  const canvas = () => host(fixture).querySelector('canvas') as HTMLCanvasElement;
  const ro = () => resize[0];
  /** First size notification, then the hero comes into view. */
  const show = () => {
    ro().notify();
    io.triggerAll(true);
  };
  const setHidden = (value: boolean) => {
    hidden = value;
    document.dispatchEvent(new Event('visibilitychange'));
  };

  beforeEach(() => {
    reduced = false;
    hidden = false;
    contextAvailable = true;
    ctx = fakeContext();
    frames = stubFrames();
    resize = stubResizeObserver();
    io = stubIntersectionObserver();
    motion = stubMotionQuery();
    getContext = vi
      .spyOn(HTMLCanvasElement.prototype, 'getContext')
      .mockImplementation(() => (contextAvailable ? (ctx as unknown as CanvasRenderingContext2D) : null));
    canvasBox = rect(0, 0, 1280, 860);
    vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockImplementation(() => canvasBox);
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
    target = document.createElement('div');
    vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(rect(716, 150, 500, 560));
  });

  afterEach(() => {
    vi.useRealTimers();
    io.restore();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    Reflect.deleteProperty(document, 'hidden');
    Reflect.deleteProperty(window, 'devicePixelRatio');
    Object.defineProperty(window, 'matchMedia', { value: originalMatchMedia, configurable: true, writable: true });
  });

  it('renders one canvas hidden from assistive tech, with no inline style', () => {
    create();
    expect(host(fixture).querySelectorAll('canvas').length).toBe(1);
    expect(canvas().getAttribute('aria-hidden')).toBe('true');
    expect(host(fixture).querySelectorAll('[style]').length).toBe(0);
  });

  it('sets up after render: observes the canvas and the target, but draws only after measuring', () => {
    create();
    expect(getContext).toHaveBeenCalledWith('2d');
    expect(ro().observed.has(canvas())).toBe(true);
    expect(ro().observed.has(target)).toBe(true);
    expect(io.instances[0].observed).toContain(canvas());
    expect(frames.request).not.toHaveBeenCalled();
  });

  it('sizes the canvas from the observer with the pixel ratio capped at 2', () => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 3, configurable: true });
    create();
    ro().notify();
    expect([canvas().width, canvas().height]).toEqual([2560, 1720]);
    expect(ctx['setTransform']).toHaveBeenCalledWith(2, 0, 0, 2, 0, 0);
  });

  describe('frame loop', () => {
    it('starts only once the hero is visible and the tab is active', () => {
      hidden = true;
      create();
      ro().notify();
      expect(frames.request).not.toHaveBeenCalled();
      io.triggerAll(true);
      expect(frames.request).not.toHaveBeenCalled();
      setHidden(false);
      expect(frames.pending).toBe(1);
    });

    it('draws every line each frame and keeps requesting frames while visible', () => {
      create();
      show();
      frames.run(1000);
      expect(ctx['clearRect']).toHaveBeenCalledWith(0, 0, 1280, 860);
      expect(ctx['stroke'].mock.calls.length).toBeGreaterThan(0);
      expect(frames.pending).toBe(1);
      const strokes = ctx['stroke'].mock.calls.length;
      frames.run(1016);
      expect(ctx['stroke'].mock.calls.length).toBeGreaterThan(strokes);
      expect(frames.pending).toBe(1);
    });

    it('skips a frame that comes sooner than 10 ms after the last one', () => {
      create();
      show();
      frames.run(1000);
      const clears = ctx['clearRect'].mock.calls.length;
      frames.run(1004);
      expect(ctx['clearRect'].mock.calls.length).toBe(clears);
      expect(frames.pending).toBe(1);
    });

    it('stops when the hero leaves the viewport and resumes when it returns', () => {
      create();
      show();
      io.triggerAll(false);
      expect(frames.cancel).toHaveBeenCalled();
      expect(frames.pending).toBe(0);
      io.triggerAll(true);
      expect(frames.pending).toBe(1);
    });

    it('stops when the tab is hidden and resumes when it is shown again', () => {
      create();
      show();
      frames.run(1000);
      setHidden(true);
      expect(frames.pending).toBe(0);
      setHidden(false);
      expect(frames.pending).toBe(1);
    });

    it('requests no further frame once stopped, even if a queued frame still fires', () => {
      create();
      show();
      const [queued] = frames.request.mock.calls[0];
      io.triggerAll(false);
      const requests = frames.request.mock.calls.length;
      queued(2000);
      expect(frames.request.mock.calls.length).toBe(requests);
    });
  });

  describe('reduced motion', () => {
    it('draws one still frame and requests no frame', () => {
      reduced = true;
      create();
      show();
      expect(ctx['clearRect']).toHaveBeenCalledTimes(1);
      expect(ctx['stroke'].mock.calls.length).toBeGreaterThan(0);
      expect(frames.request).not.toHaveBeenCalled();
    });

    it('stops the loop and holds still when the preference turns on, and runs again when it turns off', () => {
      create();
      show();
      expect(frames.pending).toBe(1);
      reduced = true;
      motion.fire();
      expect(frames.pending).toBe(0);
      expect(ctx['clearRect']).toHaveBeenCalled();
      reduced = false;
      motion.fire();
      expect(frames.pending).toBe(1);
    });

    it('stops at once when the visitor pauses mid-run, holds a still frame, and runs again on resume', () => {
      create(undefined, true);
      show();
      frames.run(1000);
      expect(frames.pending).toBe(1);
      const pause = TestBed.inject(MotionPause);
      const draws = ctx['clearRect'].mock.calls.length;
      pause.toggle();
      fixture.detectChanges();
      expect(frames.pending).toBe(0);
      expect(ctx['clearRect'].mock.calls.length).toBe(draws + 1);
      pause.toggle();
      fixture.detectChanges();
      expect(frames.pending).toBe(1);
      document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
    });

    it('redraws the still frame after a settled resize', () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      reduced = true;
      create();
      show();
      const draws = ctx['clearRect'].mock.calls.length;
      canvasBox = rect(0, 0, 390, 1400);
      ro().notify();
      ro().notify();
      expect(ctx['clearRect'].mock.calls.length).toBe(draws);
      vi.advanceTimersByTime(120);
      expect(ctx['clearRect'].mock.calls.length).toBe(draws + 1);
      expect(canvas().width).toBe(390);
      expect(frames.request).not.toHaveBeenCalled();
    });
  });

  describe('resize and target', () => {
    it('measures again after resizing settles and adapts the number of lines', () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      // Same random value everywhere: every seeded line is mid-flight, so each one is drawn.
      vi.spyOn(Math, 'random').mockReturnValue(0.5);
      create();
      show();
      frames.run(10_000);
      expect(startSquares(ctx)).toBe(LINES_WIDE);

      canvasBox = rect(0, 0, 390, 1400);
      ro().notify();
      vi.advanceTimersByTime(120);
      expect([canvas().width, canvas().height]).toEqual([390, 1400]);
      // Leaving and re-entering the viewport seeds the lines afresh.
      io.triggerAll(false);
      io.triggerAll(true);
      ctx['fillRect'].mockClear();
      frames.run(20_000);
      expect(startSquares(ctx)).toBe(LINES_NARROW);
    });

    it('observes a new target and lets go of the old one', () => {
      create();
      const next = document.createElement('div');
      fixture.componentRef.setInput('target', next);
      fixture.detectChanges();
      expect(ro().observed.has(target)).toBe(false);
      expect(ro().observed.has(next)).toBe(true);
    });

    it('falls back to the stand-in area when the target goes away', () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      create();
      show();
      fixture.componentRef.setInput('target', null);
      fixture.detectChanges();
      expect(ro().observed.has(target)).toBe(false);
      vi.advanceTimersByTime(120);
      expect(ctx['clearRect']).toHaveBeenCalled();
    });
  });

  it('ends the frame request, every observer and every listener on destroy', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const removeListener = vi.spyOn(document, 'removeEventListener');
    create();
    show();
    ro().notify();
    fixture.destroy();
    expect(frames.cancel).toHaveBeenCalled();
    expect(frames.pending).toBe(0);
    expect(ro().disconnected).toBe(true);
    expect(io.instances[0].disconnected).toBe(true);
    expect(removeListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(motion.query.removeEventListener).toHaveBeenCalledWith('change', expect.any(Function));
    expect(motion.listeners.size).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does nothing when the browser gives no 2d context', () => {
    contextAvailable = false;
    create();
    expect(resize.length).toBe(0);
    expect(io.instances.length).toBe(0);
  });

  it('measures once without a ResizeObserver', () => {
    vi.stubGlobal('ResizeObserver', undefined);
    create();
    expect(canvas().width).toBe(1280);
  });

  it('uses the browser frame functions by default', () => {
    const request = vi.fn(() => 7);
    const cancel = vi.fn();
    vi.stubGlobal('requestAnimationFrame', request);
    vi.stubGlobal('cancelAnimationFrame', cancel);
    const scheduler = TestBed.inject(FRAME_SCHEDULER);
    const callback = () => undefined;
    expect(scheduler.request(callback)).toBe(7);
    scheduler.cancel(7);
    expect(request).toHaveBeenCalledWith(callback);
    expect(cancel).toHaveBeenCalledWith(7);
  });

  it('touches no browser API on the server', () => {
    const addListener = vi.spyOn(document, 'addEventListener');
    create('server');
    expect(getContext).not.toHaveBeenCalled();
    expect(resize.length).toBe(0);
    expect(io.instances.length).toBe(0);
    expect(motion.matchMedia).not.toHaveBeenCalled();
    expect(frames.request).not.toHaveBeenCalled();
    expect(addListener).not.toHaveBeenCalledWith('visibilitychange', expect.any(Function));
    expect(HTMLCanvasElement.prototype.getBoundingClientRect).not.toHaveBeenCalled();
  });
});

/** Every visible line draws exactly one start square per frame. */
function startSquares(ctx: Record<string, ReturnType<typeof vi.fn>>): number {
  return ctx['fillRect'].mock.calls.length;
}
