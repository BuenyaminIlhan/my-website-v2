import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeFirstSteps, STEPS_PENDING_CLASS } from './first-steps';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { MOTION_ATTRIBUTE, MotionPause } from '../../../motion/motion-pause';
import { firstStepsDe } from '../../../i18n/sections/first-steps.de';
import { firstStepsEn, type FirstStep, type FirstStepsText } from '../../../i18n/sections/first-steps.en';
import { firstCallDe } from '../../../i18n/sections/first-call.de';
import { firstCallEn, type FirstCallText } from '../../../i18n/sections/first-call.en';
import { host } from '../../../../testing/fixture';
import { compiledCss, splitMedia } from '../../../../testing/compiled-css';

/** The four steps a visitor should see: the shared first call, then the section's own three. */
function expectedSteps(text: FirstStepsText, call: FirstCallText): FirstStep[] {
  return [
    { number: '01', title: call.title, sub: call.sub, body: text.firstCallBody },
    ...text.steps.map((step, i) => ({ ...step, number: `0${i + 2}` })),
  ];
}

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
    ['de', firstStepsDe, firstCallDe, 'Der Weg'],
    ['en', firstStepsEn, firstCallEn, 'Getting started'],
  ] as const)('in %s', (lang, text, call, eyebrow) => {
    const checkPage = lang === 'de' ? '/digital-check' : '/en/digital-check';
    const steps = expectedSteps(text, call);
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

    it('lists exactly four steps, numbered 01 to 04, with number, h3, subline and text', () => {
      const items = Array.from(list(el).children);
      expect(list(el).tagName).toBe('OL');
      expect(items.length).toBe(4);
      expect(items.map(li => li.querySelector('.step__num')?.textContent)).toEqual(['01', '02', '03', '04']);
      items.forEach((li, i) => {
        expect(li.tagName).toBe('LI');
        expect(li.querySelector('h3')?.textContent).toBe(steps[i].title);
        expect(li.querySelector('.step__sub')?.textContent).toBe(steps[i].sub);
        expect(li.querySelector('.step__body')?.textContent).toBe(steps[i].body);
      });
    });

    it('starts with the free first call under the title and sub line every sub-page uses', () => {
      const first = must(list(el).firstElementChild);
      expect(first.querySelector('h3')?.textContent).toBe(call.title);
      expect(first.querySelector('.step__sub')?.textContent).toBe(call.sub);
      expect(first.querySelector('.step__body')?.textContent).toBe(text.firstCallBody);
    });

    it('keeps a space between the pieces of a step in plain text', () => {
      const plain = Array.from(list(el).children).map(li => li.textContent?.replace(/\s+/g, ' ').trim());
      const [call01, check02] = steps;
      expect(plain[0]).toBe(`${call01.number} ${call01.title} ${call01.sub} ${call01.body}`);
      expect(plain[1]).toBe(`${check02.number} ${check02.title} ${check02.sub} ${check02.body} ${check02.link?.label}`);
    });

    it('links the digital check, step 02, to its page, under its text, and the others nowhere', () => {
      const controls = Array.from(list(el).children).map(li => Array.from(li.querySelectorAll('a, button, [tabindex]')));
      expect(controls.map(c => c.length)).toEqual([0, 1, 0, 0]);
      const link = controls[1][0] as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe(checkPage);
      expect(link.textContent?.trim()).toBe(text.steps[0].link?.label);
      expect(link.classList.contains('sx-link')).toBe(true);
      expect(link.previousElementSibling?.matches('.step__body')).toBe(true);
      expect(text.steps[0].link?.page).toBe('digital-check');
    });

    it('says the first call in two sentences at most', () => {
      expect(text.firstCallBody.trim()).not.toBe('');
      expect(text.firstCallBody.match(/[.!?](\s|$)/g)?.length ?? 0).toBeLessThanOrEqual(2);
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

  it('keeps the three steps after the call, which the sub-pages take too, at three', () => {
    expect(firstStepsDe.steps.length).toBe(3);
    expect(firstStepsEn.steps.length).toBe(3);
  });

  describe('look', () => {
    const css = compiledCss('src/app/home/sections/first-steps/first-steps.scss');
    const motion = splitMedia(css, 'prefers-reduced-motion: no-preference');

    it('sets four steps two by two between the breakpoints and four in a row from 1000px', () => {
      const between = splitMedia(css, 'min-width: 700px').inside;
      const wide = splitMedia(css, 'min-width: 1000px').inside;
      expect(between).toContain('grid-template-columns:repeat(2, minmax(0, 1fr))');
      expect(wide).toContain('grid-template-columns:repeat(4, minmax(0, 1fr))');
      expect(css).not.toContain('repeat(3,');
    });

    it('stages all four steps and their dots, one after the other, within the time three took', () => {
      const delays = [1, 2, 3, 4].map(n => {
        const rule = new RegExp(`\\.step:nth-child\\(${n}\\)\\{transition-delay:(\\d+)ms\\}`).exec(motion.inside);
        const dot = new RegExp(`\\.step:nth-child\\(${n}\\)::after\\{transition-delay:(\\d+)ms\\}`).exec(motion.inside);
        return [Number(rule?.[1]), Number(dot?.[1])];
      });
      const steps = delays.map(([step]) => step);
      expect(steps.every(Number.isFinite)).toBe(true);
      expect([...steps].sort((a, b) => a - b)).toEqual(steps);
      expect(steps[3]).toBeLessThanOrEqual(1300);
      delays.forEach(([step, dot]) => expect(dot).toBeGreaterThan(step));
    });

    it('moves only with motion allowed: no transition outside that query, so reduced motion shows everything at once', () => {
      // Sass merges the two-by-two timing into one query with the motion condition first.
      const twoByTwo = splitMedia(motion.outside, 'prefers-reduced-motion: no-preference)and (min-width: 700px)and (max-width: 999px');
      expect(motion.inside).toContain('transition');
      expect(twoByTwo.inside).toContain('transition');
      expect(twoByTwo.outside).not.toContain('transition');
    });

    it('reveals without touching the layout, so nothing shifts while the steps come in', () => {
      const pending = Array.from(css.matchAll(/\.steps--pending(?!:focus-within)[^{]*\{([^}]*)\}/g), m => m[1]);
      expect(pending.length).toBeGreaterThan(0);
      for (const declarations of pending) {
        for (const property of declarations.split(';').map(d => d.split(':')[0]).filter(Boolean)) {
          expect(['transform', 'opacity', 'background-size']).toContain(property);
        }
      }
    });

    it('shows a waiting list at once when focus is inside it: no hidden state, no transition', () => {
      const rules = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g), m => ({ selectors: m[1].split(','), body: m[2] }));
      const waiting = rules.flatMap(r => r.selectors).filter(sel => sel.startsWith('.steps--pending'));
      // The hidden state does not apply while focus is inside the list ...
      for (const selector of waiting.filter(sel => !sel.includes(':focus-within'))) expect(selector).toContain(':not(:focus-within)');
      // ... and what was hidden does not fade in on its way.
      const instant = rules.find(r => r.body === 'transition:none' && r.selectors.every(sel => sel.startsWith('.steps--pending:focus-within')));
      expect(instant?.selectors).toEqual(expect.arrayContaining([
        '.steps--pending:focus-within::before',
        '.steps--pending:focus-within::after',
        '.steps--pending:focus-within .step',
        '.steps--pending:focus-within .step::after',
      ]));
    });

    it('draws a second line for the second row only where the steps stand two by two', () => {
      const between = splitMedia(css, 'min-width: 700px)and (max-width: 999px').inside;
      expect(between).toMatch(/\.steps::after\{content:"";grid-row:2;/);
      expect(splitMedia(css, 'min-width: 700px)and (max-width: 999px').outside).not.toMatch(/\.steps::after\{[^}]*content:/);
    });
  });

  describe('drawing the line', () => {
    it('waits below the fold with one class and drops it when the list comes into view', () => {
      const el = render('de');
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(true);
      expect(watched(list(el))).toBe(true);

      FakeObserver.instances.forEach(o => o.report(list(el)));
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
    });

    it('draws the finished line at once when the visitor pauses motion while it waits', () => {
      const el = render('de');
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(true);
      TestBed.inject(MotionPause).toggle();
      fixture.detectChanges();
      expect(list(el).classList.contains(STEPS_PENDING_CLASS)).toBe(false);
      expect(watched(list(el))).toBe(false);
      document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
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
