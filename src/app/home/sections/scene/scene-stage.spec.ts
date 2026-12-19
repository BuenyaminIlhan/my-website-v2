import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SceneStage } from './scene-stage';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { MotionPause } from '../../../motion/motion-pause';
import { sceneDe } from '../../../i18n/sections/scene.de';
import { sceneTr } from '../../../i18n/sections/scene.tr';
import { host } from '../../../../testing/fixture';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../../../testing/browser-stubs';
import { SCENE_THRESHOLD, SCENE_TIMELINE, SceneStepNumber } from './scene.timeline';

const squash = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();

describe('SceneStage', () => {
  let fixture: ComponentFixture<SceneStage>;
  let io: IntersectionObserverStub;
  let reduced: boolean;
  const steps: SceneStepNumber[] = [];

  beforeEach(() => {
    io = stubIntersectionObserver();
    reduced = false;
    steps.length = 0;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  });
  afterEach(() => {
    document.documentElement.removeAttribute('data-motion');
    vi.useRealTimers();
    io.restore();
  });

  const render = (lang: 'de' | 'tr' = 'de', mode: 'live' | 'capture' = 'live'): HTMLElement => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: REDUCED_MOTION, useValue: () => reduced }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(SceneStage);
    fixture.componentRef.setInput('mode', mode);
    fixture.componentInstance.stepChange.subscribe(s => steps.push(s));
    fixture.detectChanges();
    return host(fixture);
  };

  const stage = (el: HTMLElement) => el.querySelector<HTMLElement>('.stage');
  const step = (el: HTMLElement) => stage(el)?.getAttribute('data-step');
  const wait = (ms: number) => { vi.advanceTimersByTime(ms); fixture.detectChanges(); };
  const press = (el: HTMLElement, selector: string) => { el.querySelector<HTMLButtonElement>(selector)?.click(); fixture.detectChanges(); };
  const view = (inside: boolean, ratio?: number) => { io.triggerAll(inside, ratio); fixture.detectChanges(); };

  describe('runs on its plan', () => {
    it('starts at step 1 and does not run before 55 % of it is in view', () => {
      const el = render();
      expect(step(el)).toBe('1');
      wait(60_000);
      expect(step(el)).toBe('1');
      view(true, SCENE_THRESHOLD - 0.1);
      wait(60_000);
      expect(step(el)).toBe('1');
    });

    it('goes 1 to 5 with the durations of SCENE_TIMELINE and stays on 5', () => {
      const el = render();
      view(true, 0.6);
      const seen: string[] = [step(el) ?? ''];
      for (const entry of SCENE_TIMELINE.slice(0, 4)) {
        wait(entry.durationMs - 1);
        expect(step(el)).toBe(String(entry.step));
        wait(1);
        seen.push(step(el) ?? '');
      }
      expect(seen).toEqual(['1', '2', '3', '4', '5']);
      expect(steps).toEqual([2, 3, 4, 5]);
      wait(60_000);
      expect(step(el)).toBe('5');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('pauses when it leaves the view, keeps its place and goes on when it returns', () => {
      const el = render();
      view(true, 0.6);
      wait(1000);
      view(false);
      expect(vi.getTimerCount()).toBe(0);
      wait(60_000);
      expect(step(el)).toBe('1');
      view(true, 0.6);
      wait(2499);
      expect(step(el)).toBe('1');
      wait(1);
      expect(step(el)).toBe('2');
    });

    it('says the text of the step in a polite live region', () => {
      const el = render();
      const live = el.querySelector('[aria-live="polite"]');
      expect(squash(live?.textContent)).toBe(sceneDe.steps[0]);
      view(true, 0.6);
      wait(3500);
      expect(squash(live?.textContent)).toBe(sceneDe.steps[1]);
    });

    it('stops the observer and the timer when it is taken away', () => {
      render();
      view(true, 0.6);
      fixture.destroy();
      expect(io.instances.every(o => o.disconnected)).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('is operated with the keyboard', () => {
    it('has real buttons for back, play or pause and next, and names the step', () => {
      const el = render();
      const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.controls button'));
      expect(buttons.map(b => squash(b.textContent))).toEqual([sceneDe.controls.prev, sceneDe.controls.play, sceneDe.controls.next]);
      expect(buttons.every(b => b.tagName === 'BUTTON' && b.type === 'button')).toBe(true);
      expect(squash(el.querySelector('.controls__step')?.textContent)).toBe('Schritt 1 / 5');
      expect(buttons[0].disabled).toBe(true);
    });

    it('goes forward and back by button and stops the run', () => {
      const el = render();
      view(true, 0.6);
      press(el, '.controls button:nth-of-type(3)');
      expect(step(el)).toBe('2');
      expect(vi.getTimerCount()).toBe(0);
      press(el, '.controls button:nth-of-type(3)');
      expect(step(el)).toBe('3');
      press(el, '.controls button:nth-of-type(1)');
      expect(step(el)).toBe('2');
      wait(60_000);
      expect(step(el)).toBe('2');
    });

    it('plays and pauses with the middle button, and plays from the start after the last step', () => {
      const el = render();
      press(el, '.controls__btn--main');
      expect(squash(el.querySelector('.controls__btn--main')?.textContent)).toBe(sceneDe.controls.pause);
      wait(3500);
      expect(step(el)).toBe('2');
      press(el, '.controls__btn--main');
      wait(60_000);
      expect(step(el)).toBe('2');
      press(el, '.controls__btn--main');
      wait(3500 + 4000 + 4000);
      expect(step(el)).toBe('5');
      press(el, '.controls__btn--main');
      expect(step(el)).toBe('1');
    });

    it('does not start again by itself after the visitor paused it', () => {
      const el = render();
      view(true, 0.6);
      press(el, '.controls__btn--main');
      view(false);
      view(true, 0.6);
      wait(60_000);
      expect(step(el)).toBe('1');
    });
  });

  describe('trades', () => {
    it('offers three buttons with aria-pressed, Handwerk first', () => {
      const el = render();
      const buttons = Array.from(el.querySelectorAll<HTMLButtonElement>('.trades__btn'));
      expect(buttons.map(b => squash(b.textContent))).toEqual(['Handwerk', 'Büro', 'Lager']);
      expect(buttons.map(b => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
      expect(el.querySelector('.trades')?.getAttribute('aria-label')).toBe(sceneDe.tradeLabel);
    });

    it('goes back to step 1 on a change and swaps only the contents', () => {
      const el = render();
      view(true, 0.6);
      wait(3500 + 3500);
      expect(step(el)).toBe('3');
      const before = el.querySelectorAll('.stage *').length;
      press(el, '.trades__btn:nth-of-type(2)');
      expect(step(el)).toBe('1');
      expect(el.querySelectorAll('.stage *').length).toBe(before);
      expect(squash(el.querySelector('.card__title')?.textContent)).toBe(sceneDe.trades.buero.card.title);
      expect(el.querySelectorAll('.src')).toHaveLength(7);
      expect(el.querySelector('.stage')?.getAttribute('data-trade')).toBe('buero');
      expect(Array.from(el.querySelectorAll('.trades__btn')).map(b => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false']);
      wait(3500);
      expect(step(el)).toBe('2');
    });
  });

  describe('with reduced motion or the motion switch', () => {
    it('shows the last step at once and starts no timer', () => {
      reduced = true;
      const el = render();
      expect(step(el)).toBe('5');
      expect(vi.getTimerCount()).toBe(0);
      expect(io.instances).toHaveLength(0);
      expect(squash(el.querySelector('[aria-live="polite"]')?.textContent)).toBe(sceneDe.steps[4]);
    });

    it('jumps to the last step and stops when the visitor pauses motion while it runs', () => {
      const el = render();
      view(true, 0.6);
      wait(1000);
      TestBed.inject(MotionPause).toggle();
      fixture.detectChanges();
      expect(step(el)).toBe('5');
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('accessibility', () => {
    it('hides the picture from assistive technology and leaves every piece as text, with decorative icons', () => {
      const el = render();
      expect(stage(el)?.getAttribute('aria-hidden')).toBe('true');
      expect(Array.from(el.querySelectorAll('.src')).map(li => squash(li.textContent)))
        .toEqual(sceneDe.trades.handwerk.sources.map(s => `${s.label} ${s.text}`));
      for (const svg of Array.from(el.querySelectorAll('svg'))) expect(svg.getAttribute('role')).toBeNull();
    });

    it('keeps the tab order the same as the order on screen: trades, then controls, then the button of the result', () => {
      const el = render();
      const focusable = Array.from(el.querySelectorAll<HTMLElement>('button, a[href]')).map(n => n.className.split(' ')[0]);
      expect(focusable).toEqual(['trades__btn', 'trades__btn', 'trades__btn', 'controls__btn', 'controls__btn', 'controls__btn', 'sx-btn']);
    });

    it('shows the real button of the result only from step 5', () => {
      const el = render();
      const cta = el.querySelector('.scene__cta');
      expect(cta?.classList.contains('scene__cta--show')).toBe(false);
      press(el, '.controls__btn--main');
      wait(3500 + 3500 + 4000 + 4000);
      expect(cta?.classList.contains('scene__cta--show')).toBe(true);
      expect(cta?.getAttribute('href')).toBe('/digital-check');
    });
  });

  it('speaks Turkish on softlyx.tr', () => {
    const el = render('tr');
    expect(squash(el.querySelector('[aria-live="polite"]')?.textContent)).toBe(sceneTr.steps[0]);
    expect(el.querySelector('.scene__cta')?.getAttribute('href')).toBe('/dijital-check-up');
  });

  describe('as a camera (capture)', () => {
    it('has no controls, starts at once without the view and says when it is done', () => {
      const el = render('de', 'capture');
      expect(el.querySelector('.controls, .trades')).toBeNull();
      expect(io.instances).toHaveLength(0);
      let done = 0;
      fixture.componentInstance.done.subscribe(() => done++);
      wait(3500 + 3500 + 4000 + 4000 + 3000);
      expect(step(el)).toBe('5');
      expect(done).toBe(1);
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});

describe('SceneStage as a stand driven from outside (manual)', () => {
  it('starts no timer and no observer, and shows the step it is given', () => {
    const io = stubIntersectionObserver();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: REDUCED_MOTION, useValue: () => false }] });
    TestBed.inject(LangService).applyRoute('de', 'home');
    const fixture = TestBed.createComponent(SceneStage);
    fixture.componentRef.setInput('mode', 'manual');
    fixture.componentRef.setInput('initialTrade', 'lager');
    fixture.detectChanges();
    expect(vi.getTimerCount()).toBe(0);
    expect(io.instances).toHaveLength(0);
    fixture.componentInstance.showStep(4);
    fixture.detectChanges();
    expect(host(fixture).querySelector('.stage')?.getAttribute('data-step')).toBe('4');
    expect(host(fixture).querySelector('.stage')?.getAttribute('data-trade')).toBe('lager');
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
    io.restore();
  });
});
