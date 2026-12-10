import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { RevealObserver } from './reveal-observer';
import { MOTION_ATTRIBUTE, MotionPause } from '../motion-pause';

/** Records everything the service asks of the observer and lets a test report entries. */
class FakeObserver {
  static instances: FakeObserver[] = [];
  readonly observed = new Set<Element>();
  disconnected = false;

  constructor(
    private readonly callback: IntersectionObserverCallback,
    readonly options?: IntersectionObserverInit,
  ) {
    FakeObserver.instances.push(this);
  }

  observe(target: Element): void { this.observed.add(target); }
  unobserve(target: Element): void { this.observed.delete(target); }
  disconnect(): void { this.disconnected = true; this.observed.clear(); }

  report(...entries: { target: Element; isIntersecting: boolean }[]): void {
    this.callback(entries as IntersectionObserverEntry[], this as unknown as IntersectionObserver);
  }
}

describe('RevealObserver', () => {
  const original = (globalThis as Record<string, unknown>)['IntersectionObserver'];

  beforeEach(() => {
    FakeObserver.instances = [];
    (globalThis as Record<string, unknown>)['IntersectionObserver'] = FakeObserver;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    (globalThis as Record<string, unknown>)['IntersectionObserver'] = original;
  });

  it('shows everything still waiting at once when the visitor pauses motion', () => {
    const service = TestBed.inject(RevealObserver);
    const first = document.createElement('div');
    const second = document.createElement('div');
    const onFirst = vi.fn();
    const onSecond = vi.fn();
    service.observe(first, onFirst);
    service.observe(second, onSecond);
    const pause = TestBed.inject(MotionPause);
    pause.toggle();
    TestBed.tick();
    expect(onFirst).toHaveBeenCalledTimes(1);
    expect(onSecond).toHaveBeenCalledTimes(1);
    expect(FakeObserver.instances[0].observed.size).toBe(0);
    pause.toggle();
    TestBed.tick();
    expect(onFirst).toHaveBeenCalledTimes(1);
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it('creates no observer until the first element is observed', () => {
    TestBed.inject(RevealObserver);
    expect(FakeObserver.instances).toHaveLength(0);
  });

  it('creates one observer with the prototype options for many elements', () => {
    const service = TestBed.inject(RevealObserver);
    service.observe(document.createElement('div'), () => undefined);
    service.observe(document.createElement('div'), () => undefined);
    service.observe(document.createElement('div'), () => undefined);
    expect(FakeObserver.instances).toHaveLength(1);
    expect(FakeObserver.instances[0].observed.size).toBe(3);
    expect(FakeObserver.instances[0].options).toEqual({ rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  });

  it('calls back once and unobserves when an element is reported as visible', () => {
    const service = TestBed.inject(RevealObserver);
    const el = document.createElement('div');
    const onVisible = vi.fn();
    service.observe(el, onVisible);
    const [fake] = FakeObserver.instances;

    fake.report({ target: el, isIntersecting: false });
    expect(onVisible).not.toHaveBeenCalled();
    expect(fake.observed.has(el)).toBe(true);

    fake.report({ target: el, isIntersecting: true });
    fake.report({ target: el, isIntersecting: true });
    expect(onVisible).toHaveBeenCalledTimes(1);
    expect(fake.observed.has(el)).toBe(false);
  });

  it('shows a waiting element at once when focus moves into it, and only once', () => {
    const service = TestBed.inject(RevealObserver);
    const el = document.createElement('div');
    const inner = el.appendChild(document.createElement('button'));
    const onVisible = vi.fn();
    service.observe(el, onVisible);
    const [fake] = FakeObserver.instances;

    inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    inner.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(onVisible).toHaveBeenCalledTimes(1);
    expect(fake.observed.has(el)).toBe(false);
    fake.report({ target: el, isIntersecting: true });
    expect(onVisible).toHaveBeenCalledTimes(1);
  });

  it('stops listening for focus once the element is revealed or dropped', () => {
    const service = TestBed.inject(RevealObserver);
    const shown = document.createElement('div');
    const dropped = document.createElement('div');
    const onShown = vi.fn();
    const onDropped = vi.fn();
    service.observe(shown, onShown);
    service.observe(dropped, onDropped);
    FakeObserver.instances[0].report({ target: shown, isIntersecting: true });
    service.unobserve(dropped);
    shown.dispatchEvent(new FocusEvent('focusin'));
    dropped.dispatchEvent(new FocusEvent('focusin'));
    expect(onShown).toHaveBeenCalledTimes(1);
    expect(onDropped).not.toHaveBeenCalled();
  });

  it('unobserve stops the callback and ignores unknown elements', () => {
    const service = TestBed.inject(RevealObserver);
    const el = document.createElement('div');
    const onVisible = vi.fn();
    service.observe(el, onVisible);
    service.unobserve(el);
    service.unobserve(document.createElement('div'));
    FakeObserver.instances[0].report({ target: el, isIntersecting: true });
    expect(onVisible).not.toHaveBeenCalled();
  });

  it('reports unsupported and refuses to observe without IntersectionObserver', () => {
    (globalThis as Record<string, unknown>)['IntersectionObserver'] = undefined;
    const service = TestBed.inject(RevealObserver);
    expect(service.supported).toBe(false);
    expect(service.observe(document.createElement('div'), () => undefined)).toBe(false);
  });

  describe('safety net', () => {
    it('shows everything still waiting when the observer never reports', () => {
      const service = TestBed.inject(RevealObserver);
      const first = vi.fn();
      const second = vi.fn();
      service.observe(document.createElement('div'), first);
      service.observe(document.createElement('div'), second);
      vi.advanceTimersByTime(1499);
      expect(first).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(first).toHaveBeenCalledTimes(1);
      expect(second).toHaveBeenCalledTimes(1);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('does nothing once the observer has reported at least once', () => {
      const service = TestBed.inject(RevealObserver);
      const el = document.createElement('div');
      const onVisible = vi.fn();
      service.observe(el, onVisible);
      FakeObserver.instances[0].report({ target: el, isIntersecting: false });
      expect(vi.getTimerCount()).toBe(0);
      vi.advanceTimersByTime(5000);
      expect(onVisible).not.toHaveBeenCalled();
    });

    it('leaves no timer behind when the last element is unobserved', () => {
      const service = TestBed.inject(RevealObserver);
      const el = document.createElement('div');
      service.observe(el, () => undefined);
      expect(vi.getTimerCount()).toBe(1);
      service.unobserve(el);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('uses one timer for many elements and clears it when the service is destroyed', () => {
      const service = TestBed.inject(RevealObserver);
      service.observe(document.createElement('div'), () => undefined);
      service.observe(document.createElement('div'), () => undefined);
      expect(vi.getTimerCount()).toBe(1);
      TestBed.resetTestingModule();
      expect(vi.getTimerCount()).toBe(0);
      expect(FakeObserver.instances[0].disconnected).toBe(true);
    });
  });
});
