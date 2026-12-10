import { describe, it, expect, beforeEach, afterEach, vi, type Mock, type MockInstance } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteCheck } from './site-check';
import { CHECK_REDUCED_MOTION } from './check-flow';
import { CHECK_TIMELINE } from './check-timeline';
import { LangService } from '../services/lang.service';
import { checkDe } from '../i18n/sections/check.de';
import { host } from '../../testing/fixture';

const RUN_LENGTH = CHECK_TIMELINE.find(cue => cue.id === 'result')?.at ?? NaN;

/** A stand-in for the Animation that element.animate returns: only cancel() is used. */
interface FakeAnimation {
  cancel: Mock<() => void>;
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
    let frameRect: MockInstance<() => DOMRect>;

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

  describe('error announcement', () => {
    beforeEach(() => render());

    const message = () => need('.check__error').firstElementChild;
    const submitInvalid = () => {
      const input = need<HTMLInputElement>('input');
      input.value = 'beispiel‮.de';
      click('button[type="submit"]');
    };

    it('puts a new node into the live region for a repeated invalid submit', () => {
      need<HTMLInputElement>('input').value = 'beispiel‮.de';
      need('input').dispatchEvent(new Event('input'));
      settle();
      submitInvalid();
      const first = message();
      expect(first?.textContent?.trim()).toBe(checkDe.frame.invalid);
      submitInvalid();
      const second = message();
      expect(second).not.toBe(first);
      expect(second?.textContent?.trim()).toBe(checkDe.frame.invalid);
      expect(need('.check__error').children).toHaveLength(1);
      expect(need('.check__error').getAttribute('aria-live')).toBe('assertive');
    });
  });

  describe.each([
    ['de', 'Das Beispiel läuft'],
    ['en', 'The example is running'],
  ] as const)('headings in %s', (lang, running) => {
    beforeEach(() => render(lang));

    const headings = () =>
      Array.from(el.querySelectorAll('h1, h2, h3, h4, h5, h6')).filter(node => !node.closest('[data-slot]'));

    it('gives every view one h2; the running one is visually hidden', () => {
      expect(headings().map(node => node.tagName)).toEqual(['H2']);
      click('button[type="submit"]');
      const [heading, ...others] = headings();
      expect(others).toEqual([]);
      expect(heading?.tagName).toBe('H2');
      expect(heading?.classList.contains('sr-only')).toBe(true);
      expect(heading?.textContent?.trim()).toBe(running);
      expect(document.activeElement).toBe(q('.check__skip'));
      click('.check__skip');
      expect(headings().map(node => node.tagName)).toEqual(['H2']);
    });
  });

  /**
   * jsdom lays nothing out: the console's box is set by hand. The window is 768px
   * high; a top between 70 and 268px counts as already in place for scrolling.
   */
  describe('focus and scrolling', () => {
    let scroll: Mock<(options?: ScrollIntoViewOptions) => void>;
    const IN_PLACE = new DOMRect(0, 120, 800, 600);
    const PARTLY_VISIBLE = new DOMRect(0, 500, 800, 600);
    const ABOVE = new DOMRect(0, -1500, 800, 600);
    const BELOW = new DOMRect(0, 2000, 800, 600);
    const placeConsole = (rect: DOMRect) => vi.spyOn(need('.check'), 'getBoundingClientRect').mockReturnValue(rect);
    const heading = () => q('.check__result-heading');

    beforeEach(() => {
      render();
      scroll = vi.fn();
      Object.defineProperty(need('.check'), 'scrollIntoView', { value: scroll, configurable: true });
    });

    it('scrolls the console into view when the visitor starts a run from elsewhere', () => {
      placeConsole(BELOW);
      click('button[type="submit"]');
      expect(document.activeElement).toBe(q('.check__skip'));
      expect(scroll).toHaveBeenCalledTimes(1);
      expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' });
    });

    it('never scrolls nor moves the focus when the run ends by itself out of view', () => {
      placeConsole(IN_PLACE);
      click('button[type="submit"]');
      expect(scroll).not.toHaveBeenCalled();
      placeConsole(ABOVE);
      advance(RUN_LENGTH);
      expect(q('.check')?.getAttribute('data-state')).toBe('done');
      expect(scroll).not.toHaveBeenCalled();
      expect(document.activeElement).not.toBe(heading());
      expect(document.activeElement).toBe(document.body);
    });

    it('moves the focus to the result without scrolling when the run ends by itself in view', () => {
      placeConsole(IN_PLACE);
      click('button[type="submit"]');
      placeConsole(PARTLY_VISIBLE);
      advance(RUN_LENGTH);
      expect(document.activeElement).toBe(heading());
      expect(scroll).not.toHaveBeenCalled();
    });

    it('focuses the result and scrolls to it when the visitor skips', () => {
      placeConsole(IN_PLACE);
      click('button[type="submit"]');
      placeConsole(BELOW);
      advance(1000);
      click('.check__skip');
      expect(document.activeElement).toBe(heading());
      expect(scroll).toHaveBeenCalledTimes(1);
    });

    it('focuses the result without scrolling when the visitor skips and the console is in place', () => {
      placeConsole(IN_PLACE);
      click('button[type="submit"]');
      click('.check__skip');
      expect(document.activeElement).toBe(heading());
      expect(scroll).not.toHaveBeenCalled();
    });

    it('focuses the field and scrolls to it when the visitor restarts', () => {
      placeConsole(IN_PLACE);
      click('button[type="submit"]');
      click('.check__skip');
      placeConsole(ABOVE);
      click('.check__restart');
      expect(document.activeElement).toBe(q('input'));
      expect(scroll).toHaveBeenCalledTimes(1);
    });
  });
});
