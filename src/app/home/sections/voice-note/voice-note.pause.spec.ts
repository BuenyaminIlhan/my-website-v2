import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { DRAFT_LINE_COUNT, DRAFT_START_MS, HomeVoiceNote } from './voice-note';
import { MOTION_ATTRIBUTE, MotionPause } from '../../../motion/motion-pause';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../../../testing/browser-stubs';

/** The footer switch pauses motion while the example plays: the finished draft stands there at once. */
describe('HomeVoiceNote paused by the visitor', () => {
  let fixture: ComponentFixture<HomeVoiceNote>;
  let io: IntersectionObserverStub;

  const pause = () => {
    TestBed.inject(MotionPause).toggle();
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    io = stubIntersectionObserver();
    fixture = TestBed.createComponent(HomeVoiceNote);
    fixture.detectChanges();
  });

  afterEach(() => {
    io.restore();
    vi.useRealTimers();
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it.each([
    ['while the wave plays', 400],
    ['while the draft is written', DRAFT_START_MS + 200],
  ])('jumps to the finished draft %s', (_, ms) => {
    const note = fixture.componentInstance;
    note.play();
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
    expect(note.busy()).toBe(true);
    pause();
    expect(note.state()).toBe('done');
    expect(note.shownTitle()).toBe(note.text().draftTitle);
    expect(Array.from({ length: DRAFT_LINE_COUNT }, (_, i) => note.lineIn(i))).not.toContain(false);
    // No step of the sequence is left: time passing changes nothing any more.
    const runs = note.runs();
    vi.advanceTimersByTime(10_000);
    expect(note.runs()).toBe(runs);
    expect(note.state()).toBe('done');
  });

  it('leaves the placeholder alone when nothing plays', () => {
    pause();
    expect(fixture.componentInstance.state()).toBe('idle');
  });

  it('plays straight to the finished draft while paused', () => {
    pause();
    fixture.componentInstance.play();
    expect(fixture.componentInstance.state()).toBe('done');
  });
});
