import { describe, it, expect, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { PLATFORM_ID, computed } from '@angular/core';
import { REDUCED_MOTION } from './reduced-motion';
import { MOTION_ATTRIBUTE, MotionPause } from './motion-pause';
import { CHECK_REDUCED_MOTION } from '../site-check/check-flow';

describe('REDUCED_MOTION', () => {
  const original = window.matchMedia;

  afterEach(() => {
    Object.defineProperty(window, 'matchMedia', { value: original, configurable: true, writable: true });
  });

  function stubMatchMedia(matches: boolean) {
    const matchMedia = vi.fn((query: string) => ({ matches, media: query }) as MediaQueryList);
    Object.defineProperty(window, 'matchMedia', { value: matchMedia, configurable: true, writable: true });
    return matchMedia;
  }

  it('reads the media query only when called, not when injected', () => {
    const matchMedia = stubMatchMedia(true);
    const prefers = TestBed.inject(REDUCED_MOTION);
    expect(matchMedia).not.toHaveBeenCalled();
    expect(prefers()).toBe(true);
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  });

  it('follows a changed preference between calls', () => {
    stubMatchMedia(false);
    const prefers = TestBed.inject(REDUCED_MOTION);
    expect(prefers()).toBe(false);
    stubMatchMedia(true);
    expect(prefers()).toBe(true);
  });

  it('is false when the browser has no matchMedia', () => {
    Object.defineProperty(window, 'matchMedia', { value: undefined, configurable: true, writable: true });
    expect(TestBed.inject(REDUCED_MOTION)()).toBe(false);
  });

  it('is false on the server without touching the window', () => {
    const matchMedia = stubMatchMedia(true);
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });
    expect(TestBed.inject(REDUCED_MOTION)()).toBe(false);
    expect(matchMedia).not.toHaveBeenCalled();
  });

  it('is true while the visitor paused motion on the page, even when the system allows it', () => {
    const matchMedia = stubMatchMedia(false);
    const prefers = TestBed.inject(REDUCED_MOTION);
    const pause = TestBed.inject(MotionPause);
    pause.toggle();
    expect(prefers()).toBe(true);
    pause.toggle();
    expect(prefers()).toBe(false);
    expect(matchMedia).toHaveBeenCalled();
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it('stays true with the system setting on, whatever the switch says', () => {
    stubMatchMedia(true);
    expect(TestBed.inject(MotionPause).paused()).toBe(false);
    expect(TestBed.inject(REDUCED_MOTION)()).toBe(true);
  });

  it('does not make a computed depend on the switch: callers ask, they do not subscribe', () => {
    stubMatchMedia(false);
    const prefers = TestBed.inject(REDUCED_MOTION);
    let runs = 0;
    const answer = computed(() => {
      runs += 1;
      return prefers();
    });
    expect(answer()).toBe(false);
    TestBed.inject(MotionPause).toggle();
    expect(answer()).toBe(false);
    expect(runs).toBe(1);
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it('is the same token that check-flow exports as CHECK_REDUCED_MOTION', () => {
    expect(CHECK_REDUCED_MOTION).toBe(REDUCED_MOTION);
  });
});
