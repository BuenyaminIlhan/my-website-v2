import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeFirstSteps, STEPS_PENDING_CLASS } from './first-steps';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { firstStepsDe } from '../../../i18n/sections/first-steps.de';
import { firstStepsEn } from '../../../i18n/sections/first-steps.en';
import { host } from '../../../../testing/fixture';

/** The element must exist; fails the test with a clear message otherwise. */
function must<T>(value: T | null): T {
  if (value === null) throw new Error('expected element is missing');
  return value;
}

const globals = globalThis as Record<string, unknown>;

/** Minimal IntersectionObserver: records what is watched and reports on demand. */
class FakeObserver {
  static instances: FakeObserver[] = [];
  readonly observed = new Set<Element>();
  readonly unobserved: Element[] = [];

  constructor(private readonly callback: IntersectionObserverCallback) {
    FakeObserver.instances.push(this);
  }

  observe(target: Element): void { this.observed.add(target); }
  unobserve(target: Element): void { this.observed.delete(target); this.unobserved.push(target); }
  disconnect(): void { this.observed.clear(); }

  report(target: Element): void {
    this.callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

describe('HomeFirstSteps', () => {
  let fixture: ComponentFixture<HomeFirstSteps>;
  const original = globals['IntersectionObserver'];

  beforeEach(() => {
    FakeObserver.instances = [];
    globals['IntersectionObserver'] = FakeObserver;
  });
  afterEach(() => {
    globals['IntersectionObserver'] = original;
    vi.restoreAllMocks();
  });

  const watched = (target: Element) => FakeObserver.instances.some(o => o.observed.has(target));

  /** `top` is where the list sits in the jsdom window (innerHeight is 768). */
  const render = (lang: 'de' | 'en', options: { reduced?: boolean; top?: number } = {}) => {
    const { reduced = false, top = 2000 } = options;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: REDUCED_MOTION, useValue: () => reduced }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeFirstSteps);
    fixture.detectChanges();
    return host(fixture);
  };

  const list = (el: HTMLElement) => must(el.querySelector<HTMLElement>('ol.steps'));

  describe.each([
    ['de', firstStepsDe, 'Der Weg'],
    ['en', firstStepsEn, 'Getting started'],
  ] as const)('in %s', (lang, text, eyebrow) => {
    const checkPage = lang === 'de' ? '/digital-check' : '/en/digital-check';
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2 and no h1, under the id weg', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`04 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = must(el.querySelector('section#weg'));
      expect(section.classList.contains('sx-section')).toBe(true);
      expect(section.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('lists exactly three steps with number, h3, subline and text', () => {
      const items = Array.from(list(el).children);
      expect(list(el).tagName).toBe('OL');
      expect(items.length).toBe(3);
      items.forEach((li, i) => {
        expect(li.tagName).toBe('LI');
        expect(li.querySelector('.step__num')?.textContent).toBe(text.steps[i].number);
        expect(li.querySelector('h3')?.textContent).toBe(text.steps[i].title);
        expect(li.querySelector('.step__sub')?.textContent).toBe(text.steps[i].sub);
        expect(li.querySelector('.step__body')?.textContent).toBe(text.steps[i].body);
      });
    });

    it('keeps a space between the pieces of a step in plain text', () => {
      const step = text.steps[0];
      const plain = must(list(el).firstElementChild).textContent?.replace(/\s+/g, ' ').trim();
      expect(plain).toBe(`${step.number} ${step.title} ${step.sub} ${step.body} ${step.link?.label}`);
    });

    it('links the first step to the digital check page, under its text, and the others nowhere', () => {
      const controls = Array.from(list(el).children).map(li => Array.from(li.querySelectorAll('a, button, [tabindex]')));
      expect(controls.map(c => c.length)).toEqual([1, 0, 0]);
      const link = controls[0][0] as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(checkPage);
      expect(link.textContent?.trim()).toBe(text.steps[0].link?.label);
      expect(link.classList.contains('sx-link')).toBe(true);
      expect(link.previousElementSibling?.matches('.step__body')).toBe(true);
      expect(text.steps[0].link?.page).toBe('digital-check');
    });

    it('has no other controls, no decorative elements in the list and no inline styles', () => {
      expect(el.querySelectorAll('a, button, [tabindex]').length).toBe(1);
      expect(el.querySelectorAll('[style]').length).toBe(0);
      expect(list(el).querySelectorAll('[aria-hidden]').length).toBe(0);
    });
  });

  it('has the German copy of the prototype', () => {
    expect(firstStepsDe.steps.map(s => s.title)).toEqual([
      'Ein Tag bei Ihnen',
      'Eine Sache, ein Festpreis',
      'Es läuft, und ich bleibe dran',
    ]);
  });

  describe('drawing the line', () => {
    it('waits below the fold with one class and drops it when the list comes into view', () => {
      const el = render('de');
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(true);
      expect(watched(list(el))).toBe(true);

      FakeObserver.instances.forEach(o => o.report(list(el)));
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
    });

    it('leaves the list finished when it is already in view', () => {
      const el = render('de', { top: 100 });
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
      expect(watched(list(el))).toBe(false);
    });

    it('leaves the list finished with reduced motion', () => {
      const el = render('de', { reduced: true });
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
      expect(watched(list(el))).toBe(false);
    });

    it('leaves the list finished without IntersectionObserver', () => {
      globals['IntersectionObserver'] = undefined;
      const el = render('de');
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
    });

    it('stops watching when the section is destroyed', () => {
      const el = render('de');
      const target = list(el);
      const watcher = must(FakeObserver.instances.find(o => o.observed.has(target)) ?? null);
      fixture.destroy();
      expect(watcher.unobserved).toContain(target);
    });
  });
});
