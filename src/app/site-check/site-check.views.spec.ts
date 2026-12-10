import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteCheck } from './site-check';
import { CHECK_REDUCED_MOTION } from './check-flow';
import { CHECK_TIMELINE } from './check-timeline';
import { LangService } from '../services/lang.service';
import { host } from '../../testing/fixture';

const RUN_LENGTH = CHECK_TIMELINE.find(cue => cue.id === 'result')?.at ?? NaN;

/** A stand-in for the Animation that element.animate returns: only cancel() is used. */
interface FakeAnimation {
  cancel: ReturnType<typeof vi.fn>;
}

/** Changes of view: the frame's morph, focus and scrolling, headings and announcements. */
describe('SiteCheck views', () => {
  let fixture: ComponentFixture<SiteCheck>;
  let el: HTMLElement;

  const render = (lang: 'de' | 'en' = 'de') => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CHECK_REDUCED_MOTION, useValue: () => false }],
    });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(SiteCheck);
    TestBed.tick();
    el = host(fixture);
    document.body.appendChild(el);
  };

  const settle = () => TestBed.tick();
  const advance = (ms: number) => {
    vi.advanceTimersByTime(ms);
    settle();
  };
  const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const need = <T extends Element = HTMLElement>(selector: string): T => {
    const node = q<T>(selector);
    if (!node) throw new Error(`no ${selector}`);
    return node;
  };
  const click = (selector: string) => {
    const button = need<HTMLButtonElement>(selector);
    button.focus();
    button.click();
    settle();
  };

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('morph of the frame', () => {
    let animations: FakeAnimation[];
    let frameRect: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      render();
      animations = [];
      const frame = need('.check__frame');
      const animate = vi.fn(() => {
        const animation = { cancel: vi.fn() };
        animations.push(animation);
        return animation;
      });
      Object.defineProperty(frame, 'animate', { value: animate, configurable: true });
      frameRect = vi.spyOn(frame, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 100, 800, 500));
    });

    it('cancels a running morph when the console is destroyed', () => {
      click('button[type="submit"]');
      expect(animations).toHaveLength(1);
      advance(300);
      fixture.destroy();
      expect(animations[0].cancel).toHaveBeenCalledTimes(1);
    });

    it('cancels a running morph before it measures the next view', () => {
      click('button[type="submit"]');
      advance(300);
      const first = animations[0];
      expect(first.cancel).not.toHaveBeenCalled();
      click('.check__skip');
      expect(first.cancel).toHaveBeenCalledTimes(1);
      expect(animations).toHaveLength(2);
      // The last read of the frame is the new view's size: it must come after the cancel.
      const cancelledAt = first.cancel.mock.invocationCallOrder[0];
      const measuredAt = frameRect.mock.invocationCallOrder.at(-1) ?? 0;
      expect(cancelledAt).toBeLessThan(measuredAt);
    });
  });
});
