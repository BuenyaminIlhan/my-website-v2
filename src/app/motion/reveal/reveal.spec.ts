import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { REDUCED_MOTION } from '../reduced-motion';
import { Reveal } from './reveal';
import { RevealObserver } from './reveal-observer';

const VIEWPORT = 800;

class FakeObserver {
  static instances: FakeObserver[] = [];
  readonly observed = new Set<Element>();

  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeObserver.instances.push(this);
  }

  observe(target: Element): void { this.observed.add(target); }
  unobserve(target: Element): void { this.observed.delete(target); }
  disconnect(): void { this.observed.clear(); }

  report(target: Element, isIntersecting: boolean): void {
    this.callback([{ target, isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

@Component({
  selector: 'app-host',
  imports: [Reveal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="above" sxReveal></div>
    <div id="inside" sxReveal></div>
    <div id="below" sxReveal></div>
    <div id="step2" sxReveal="2"></div>
    <div id="step9" sxReveal="9"></div>
    <div id="stepBad" sxReveal="abc"></div>
    <div id="stepNeg" [sxReveal]="-3"></div>
    @if (shown()) {
      <div id="late" [sxReveal]="3"></div>
    }
  `,
})
class HostComponent {
  readonly shown = signal(true);
}

/** Top of each element in the page, by id. Everything else counts as far below. */
const TOPS: Record<string, number> = { above: -300, inside: 100, below: 1500 };

describe('Reveal', () => {
  const globals = globalThis as Record<string, unknown>;
  const originalObserver = globals['IntersectionObserver'];
  const originalHeight = window.innerHeight;

  beforeEach(() => {
    FakeObserver.instances = [];
    globals['IntersectionObserver'] = FakeObserver;
    Object.defineProperty(window, 'innerHeight', { value: VIEWPORT, configurable: true, writable: true });
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { top: TOPS[this.id] ?? 2000 } as DOMRect;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    globals['IntersectionObserver'] = originalObserver;
    Object.defineProperty(window, 'innerHeight', { value: originalHeight, configurable: true, writable: true });
  });

  async function render(): Promise<{ fixture: ComponentFixture<HostComponent>; el: (id: string) => HTMLElement }> {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    return { fixture, el: id => root.querySelector<HTMLElement>('#' + id) as HTMLElement };
  }

  describe('with motion allowed', () => {
    it('hides an element below the fold and observes it', async () => {
      const { el } = await render();
      expect(el('below').classList.contains('sx-reveal--pending')).toBe(true);
      expect(el('below').classList.contains('sx-reveal--in')).toBe(false);
      expect(FakeObserver.instances[0].observed.has(el('below'))).toBe(true);
    });

    it('never hides or observes elements inside or above the viewport', async () => {
      const { el } = await render();
      for (const id of ['above', 'inside']) {
        expect(el(id).className).toBe('');
        expect(el(id).hasAttribute('data-sx-reveal-step')).toBe(false);
        expect(FakeObserver.instances[0].observed.has(el(id))).toBe(false);
      }
    });

    it('swaps pending for the transition class and unobserves when reported', async () => {
      const { el } = await render();
      const fake = FakeObserver.instances[0];
      fake.report(el('below'), false);
      expect(el('below').classList.contains('sx-reveal--pending')).toBe(true);

      fake.report(el('below'), true);
      expect(el('below').classList.contains('sx-reveal--pending')).toBe(false);
      expect(el('below').classList.contains('sx-reveal--in')).toBe(true);
      expect(fake.observed.has(el('below'))).toBe(false);
    });

    it('shows an element below the fold when focus moves into it', async () => {
      const { el } = await render();
      el('below').dispatchEvent(new FocusEvent('focusin'));
      expect(el('below').classList.contains('sx-reveal--pending')).toBe(false);
      expect(FakeObserver.instances[0].observed.has(el('below'))).toBe(false);
    });

    it('drops the transition class and the stagger once the slide-in is over', async () => {
      const { el } = await render();
      vi.useFakeTimers();
      try {
        FakeObserver.instances[0].report(el('step2'), true);
        vi.advanceTimersByTime(1000 + 2 * 90);
        expect(el('step2').classList.contains('sx-reveal--in')).toBe(true);
        vi.advanceTimersByTime(60);
        expect(el('step2').className).toBe('');
        expect(el('step2').hasAttribute('data-sx-reveal-step')).toBe(false);
        expect(vi.getTimerCount()).toBe(0);
      } finally {
        vi.useRealTimers();
      }
    });

    it('leaves no timer behind when the element goes while it slides in', async () => {
      const { fixture, el } = await render();
      vi.useFakeTimers();
      try {
        FakeObserver.instances[0].report(el('late'), true);
        expect(vi.getTimerCount()).toBe(1);
        fixture.componentInstance.shown.set(false);
        fixture.detectChanges();
        expect(vi.getTimerCount()).toBe(0);
      } finally {
        vi.useRealTimers();
      }
    });

    it('reads the layout once per element, at setup only', async () => {
      const { el } = await render();
      const reads = vi.mocked(HTMLElement.prototype.getBoundingClientRect).mock.calls.length;
      FakeObserver.instances[0].report(el('below'), true);
      expect(vi.mocked(HTMLElement.prototype.getBoundingClientRect).mock.calls.length).toBe(reads);
      expect(reads).toBe(8);
    });

    it('shares one observer for all elements', async () => {
      await render();
      expect(FakeObserver.instances).toHaveLength(1);
      expect(FakeObserver.instances[0].observed.size).toBe(6);
    });

    it('sets the stagger attribute, capped to 0..5, and uses no inline style', async () => {
      const { el } = await render();
      const step = (id: string) => el(id).getAttribute('data-sx-reveal-step');
      expect(step('below')).toBe('0');
      expect(step('step2')).toBe('2');
      expect(step('step9')).toBe('5');
      expect(step('stepBad')).toBe('0');
      expect(step('stepNeg')).toBe('0');
      expect(step('late')).toBe('3');
      for (const id of ['below', 'step2', 'step9', 'stepBad', 'stepNeg', 'late']) {
        expect(el(id).hasAttribute('style')).toBe(false);
      }
      FakeObserver.instances[0].report(el('step2'), true);
      expect(el('step2').hasAttribute('style')).toBe(false);
    });
  });

  describe('destroy', () => {
    it('unobserves an element that is removed before it was revealed, with no timer left', async () => {
      vi.useFakeTimers();
      try {
        const { fixture, el } = await render();
        const late = el('late');
        expect(FakeObserver.instances[0].observed.has(late)).toBe(true);
        fixture.componentInstance.shown.set(false);
        fixture.detectChanges();
        expect(FakeObserver.instances[0].observed.has(late)).toBe(false);

        fixture.destroy();
        expect(FakeObserver.instances[0].observed.size).toBe(0);
        expect(vi.getTimerCount()).toBe(0);
      } finally {
        vi.useRealTimers();
      }
    });

    it('does nothing when destroyed before the first render in the browser', () => {
      const fixture = TestBed.createComponent(HostComponent);
      fixture.destroy();
      expect(FakeObserver.instances).toHaveLength(0);
    });
  });

  describe('leaves the element as rendered', () => {
    async function expectUntouched(): Promise<void> {
      const { el } = await render();
      for (const id of ['above', 'inside', 'below', 'step2', 'step9', 'late']) {
        expect(el(id).className).toBe('');
        expect(el(id).hasAttribute('data-sx-reveal-step')).toBe(false);
      }
    }

    it('with reduced motion', async () => {
      TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => true }] });
      await expectUntouched();
      expect(FakeObserver.instances).toHaveLength(0);
    });

    it('without IntersectionObserver', async () => {
      globals['IntersectionObserver'] = undefined;
      expect(TestBed.inject(RevealObserver).supported).toBe(false);
      await expectUntouched();
      // The server has no IntersectionObserver either (and afterNextRender never runs there).
      expect(HTMLElement.prototype.getBoundingClientRect).not.toHaveBeenCalled();
    });
  });
});
