import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { PLATFORM_ID } from '@angular/core';
import {
  DONE_PAUSE_MS,
  DRAFT_LINE_COUNT,
  DRAFT_START_MS,
  FIRST_LINE_MS,
  HomeVoiceNote,
  LINE_STEP_MS,
  TYPE_STEP_MS,
  WAVE_BAR_COUNT,
  WAVE_BAR_WIDTH,
  WAVE_HEIGHT,
  WAVE_MS,
  WAVE_WIDTH,
  waveBars,
  waveHeights,
} from './voice-note';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { voiceNoteDe } from '../../../i18n/sections/voice-note.de';
import { voiceNoteEn, type VoiceNoteText } from '../../../i18n/sections/voice-note.en';
import { checkRule } from '../../../../testing/text-rules';
import { host } from '../../../../testing/fixture';
import { compiledCss, splitMedia } from '../../../../testing/compiled-css';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../../../testing/browser-stubs';

/** The element must exist; fails the test with a clear message otherwise. */
function must<T>(value: T | null): T {
  if (value === null) throw new Error('expected element is missing');
  return value;
}

const squash = (value: string | null | undefined): string => (value ?? '').replace(/\s+/g, ' ').trim();

/** Every string of a text object, nested arrays and objects included. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings);
  return [];
}

/** Text that assistive technology gets: everything outside aria-hidden subtrees. */
function exposedText(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? '';
  if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return '';
  return Array.from(node.childNodes).map(exposedText).join('');
}

/** Time from the start of writing until the draft is done, for a title of this length. */
const writingMs = (title: string): number =>
  (title.length - 1) * TYPE_STEP_MS + FIRST_LINE_MS + (DRAFT_LINE_COUNT - 1) * LINE_STEP_MS + DONE_PAUSE_MS;

describe('HomeVoiceNote', () => {
  let fixture: ComponentFixture<HomeVoiceNote>;
  let io: IntersectionObserverStub;
  let reduced: boolean;

  beforeEach(() => {
    io = stubIntersectionObserver();
    reduced = false;
  });
  afterEach(() => {
    io.restore();
    vi.useRealTimers();
  });

  const render = (lang: 'de' | 'en' = 'de', platform?: string) => {
    TestBed.configureTestingModule({
      providers: [
        { provide: REDUCED_MOTION, useValue: () => reduced },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeVoiceNote);
    fixture.detectChanges();
    return host(fixture);
  };

  const el = () => host(fixture);
  const q = (selector: string) => must(el().querySelector<HTMLElement>(selector));
  const state = () => q('.voice').getAttribute('data-state');
  const button = () => q('button') as HTMLButtonElement;
  const press = () => {
    button().click();
    fixture.detectChanges();
  };
  const advance = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const typed = () => el().querySelector('.voice__typed')?.textContent ?? null;
  const linesIn = () => el().querySelectorAll('.voice__wl.is-in').length;
  const status = () => q('[role="status"]').textContent ?? '';

  describe.each([
    ['de', voiceNoteDe, 'Beispiel'],
    ['en', voiceNoteEn, 'example'],
  ] as const)('in %s', (lang, text: VoiceNoteText, exampleWord) => {
    let root: HTMLElement;
    beforeEach(() => { root = render(lang); });

    it('marks itself as an example right above an h3, with no h1 or h2', () => {
      const eyebrow = q('.sx-eyebrow');
      expect(squash(eyebrow.textContent)).toBe(text.eyebrow);
      expect(text.eyebrow).toContain(exampleWord);
      expect(eyebrow.nextElementSibling?.tagName).toBe('H3');
      expect(root.querySelectorAll('h3').length).toBe(1);
      expect(q('h3').textContent).toBe(text.heading);
      expect(root.querySelectorAll('h1, h2').length).toBe(0);
    });

    it('shows the spoken note as a quotation with its length', () => {
      expect(q('blockquote').textContent).toBe(text.quote);
      expect(q('.voice__len').textContent).toBe(text.length);
    });

    it('has one real button with the first label and a placeholder', () => {
      expect(root.querySelectorAll('button').length).toBe(1);
      expect(button().type).toBe('button');
      expect(button().textContent?.trim()).toBe(text.button);
      expect(button().hasAttribute('aria-disabled')).toBe(false);
      expect(q('.voice__ph').getAttribute('aria-hidden')).toBe('true');
      expect(squash(q('.voice__ph').textContent)).toBe(text.placeholder);
    });

    it('holds the complete draft as readable text, words never run together', () => {
      const doc = q('.voice__doc');
      expect(squash(q('.voice__doc-k').textContent)).toBe(`${text.draftKind} ${text.draftSource}`);
      expect(q('.voice__doc-title').textContent).toBe(text.draftTitle);
      const rows = Array.from(doc.querySelectorAll('ol > li')).map(li => squash(li.textContent));
      expect(rows).toEqual(text.positions.map((p, i) => `${i + 1} ${p.name} ${p.quantity}`));
      const foot = Array.from(doc.querySelectorAll('.voice__foot p')).map(p => p.textContent);
      expect(foot).toEqual([text.wish, text.approval]);
    });

    it('names no price and no currency anywhere', () => {
      const all = strings(text).join('\n');
      expect(checkRule('currency', all)).toEqual([]);
      // The only numbers: the length 0:14, 8 m² and one piece.
      const numbers = new Set(all.match(/\d+/g));
      expect([...numbers].sort()).toEqual(['0', '1', '14', '8']);
      expect(squash(root.textContent)).not.toMatch(/€|EUR|\d+[.,]\d{2}\b/);
    });
  });

  it('has the German copy of the prototype', () => {
    expect(voiceNoteDe.heading).toBe('Eine Sprachnotiz von unterwegs');
    expect(voiceNoteDe.button).toBe('Angebot entwerfen');
    expect(voiceNoteDe.buttonAgain).toBe('Noch einmal entwerfen');
    expect(voiceNoteDe.placeholder).toBe('Hier erscheint der Entwurf.');
    expect(voiceNoteDe.wish).toContain('Preise kommen aus Ihrer eigenen Liste.');
    expect(voiceNoteDe.positions.length).toBe(3);
    expect(voiceNoteEn.positions.length).toBe(3);
  });

  it('renders the full draft on the server, idle, with nothing running', () => {
    vi.useFakeTimers();
    render('de', 'server');
    expect(state()).toBe('idle');
    expect(q('.voice__doc-title').textContent).toBe(voiceNoteDe.draftTitle);
    expect(el().querySelector('.voice__typed')).toBeNull();
    expect(linesIn()).toBe(DRAFT_LINE_COUNT);
    for (const line of [...voiceNoteDe.positions.map(p => p.name), voiceNoteDe.wish, voiceNoteDe.approval]) {
      expect(el().textContent).toContain(line);
    }
    expect(status()).toBe('');
    expect(vi.getTimerCount()).toBe(0);
  });

  describe('the sequence', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      render('de');
    });

    it('plays the wave first, then types the title, then brings in the lines, then changes the button', () => {
      const title = voiceNoteDe.draftTitle;
      press();
      expect(state()).toBe('playing');
      expect(button().getAttribute('aria-disabled')).toBe('true');
      expect(DRAFT_START_MS).toBeGreaterThan(WAVE_MS);

      advance(DRAFT_START_MS - 1);
      expect(state()).toBe('playing');
      advance(1);
      expect(state()).toBe('writing');
      expect(typed()).toBe(title.slice(0, 1));
      expect(linesIn()).toBe(0);

      advance((title.length - 2) * TYPE_STEP_MS);
      expect(typed()).toBe(title.slice(0, -1));
      advance(TYPE_STEP_MS);
      // The last letter is in: the plain title replaces the typed overlay and its caret.
      expect(typed()).toBeNull();
      expect(q('.voice__doc-title').textContent).toBe(title);
      expect(linesIn()).toBe(0);

      advance(FIRST_LINE_MS);
      expect(linesIn()).toBe(1);
      for (let n = 2; n <= DRAFT_LINE_COUNT; n++) {
        advance(LINE_STEP_MS);
        expect(linesIn()).toBe(n);
        expect(el().querySelectorAll('.voice__wl')[n - 1].classList.contains('is-in')).toBe(true);
      }
      expect(state()).toBe('writing');
      expect(button().textContent?.trim()).toBe(voiceNoteDe.button);

      advance(DONE_PAUSE_MS);
      expect(state()).toBe('done');
      expect(button().textContent?.trim()).toBe(voiceNoteDe.buttonAgain);
      expect(button().hasAttribute('aria-disabled')).toBe(false);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('ignores a press while running and keeps the button focusable and aria-disabled', () => {
      button().focus();
      press();
      advance(DRAFT_START_MS + 5 * TYPE_STEP_MS);
      const before = typed();
      press();
      press();
      expect(state()).toBe('writing');
      expect(typed()).toBe(before);
      expect(vi.getTimerCount()).toBe(1);
      expect(button().disabled).toBe(false);
      expect(button().getAttribute('aria-disabled')).toBe('true');
      expect(document.activeElement).toBe(button());
    });

    it('replays from the beginning after the draft is done', () => {
      press();
      advance(DRAFT_START_MS + writingMs(voiceNoteDe.draftTitle));
      expect(state()).toBe('done');
      press();
      expect(state()).toBe('playing');
      expect(button().getAttribute('aria-disabled')).toBe('true');
      expect(button().textContent?.trim()).toBe(voiceNoteDe.button);
      advance(DRAFT_START_MS);
      expect(state()).toBe('writing');
      expect(typed()).toBe(voiceNoteDe.draftTitle.slice(0, 1));
      expect(linesIn()).toBe(0);
    });

    it('announces politely: a short note while running, the result once at the end, never single letters', () => {
      const region = q('[role="status"]');
      expect(region.classList.contains('sr-only')).toBe(true);
      expect(q('.voice__r').contains(region)).toBe(false);
      const heard = new Set<string>([status()]);
      press();
      heard.add(status());
      const total = DRAFT_START_MS + writingMs(voiceNoteDe.draftTitle);
      for (let t = 0; t < total; t += TYPE_STEP_MS) {
        advance(TYPE_STEP_MS);
        heard.add(status());
        // While typing, assistive tech gets the whole title once, the typed letters are hidden.
        if (typed() !== null) {
          expect(exposedText(q('.voice__doc-title'))).toBe(voiceNoteDe.draftTitle);
          expect(q('.voice__typed').getAttribute('aria-hidden')).toBe('true');
        }
      }
      expect(state()).toBe('done');
      expect([...heard]).toEqual(['', voiceNoteDe.announceRunning, `${voiceNoteDe.announceDone} ${voiceNoteDe.draftTitle}.`]);
    });

    it('carries no inline style in any state', () => {
      const seen = new Set<string>();
      const check = () => {
        seen.add(state() ?? '');
        expect(el().querySelectorAll('[style]').length).toBe(0);
      };
      check();
      press();
      check();
      advance(DRAFT_START_MS + 3 * TYPE_STEP_MS);
      check();
      advance(writingMs(voiceNoteDe.draftTitle));
      check();
      expect([...seen]).toEqual(['idle', 'playing', 'writing', 'done']);
    });

    it('leaves no timer behind when destroyed in the middle', () => {
      const animate = vi.fn();
      Object.defineProperty(Element.prototype, 'animate', { configurable: true, writable: true, value: animate });
      press();
      advance(DRAFT_START_MS + 4 * TYPE_STEP_MS);
      expect(vi.getTimerCount()).toBe(1);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
      expect(fixture.componentRef.hostView.destroyed).toBe(true);
      // No script animation was ever started; all motion is CSS bound to data-state
      // and leaves the page with the element.
      expect(animate).not.toHaveBeenCalled();
      vi.advanceTimersByTime(10_000);
      expect(vi.getTimerCount()).toBe(0);
      delete (Element.prototype as Partial<Element>).animate;
    });
  });

  it('shows the complete draft at once with reduced motion, with no timer', () => {
    vi.useFakeTimers();
    reduced = true;
    render('en');
    press();
    expect(state()).toBe('done');
    expect(vi.getTimerCount()).toBe(0);
    expect(el().querySelector('.voice__typed')).toBeNull();
    expect(q('.voice__doc-title').textContent).toBe(voiceNoteEn.draftTitle);
    expect(linesIn()).toBe(DRAFT_LINE_COUNT);
    expect(button().textContent?.trim()).toBe(voiceNoteEn.buttonAgain);
    expect(button().hasAttribute('aria-disabled')).toBe(false);
    expect(status()).toBe(`${voiceNoteEn.announceDone} ${voiceNoteEn.draftTitle}.`);
    press();
    expect(state()).toBe('done');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('puts a new node into the status region after every finished run, so the result is announced again', () => {
    vi.useFakeTimers();
    reduced = true;
    render('en');
    press();
    const first = q('[role="status"]').firstElementChild;
    expect(first?.textContent).toBe(`${voiceNoteEn.announceDone} ${voiceNoteEn.draftTitle}.`);
    press();
    const second = q('[role="status"]').firstElementChild;
    expect(second).not.toBe(first);
    expect(second?.textContent).toBe(first?.textContent);
    expect(q('[role="status"]').children.length).toBe(1);
  });

  it('lets a click on the round play symbol start the sequence, while it stays out of reach of assistive technology', () => {
    vi.useFakeTimers();
    render('en');
    const symbol = q('.voice__play');
    expect(symbol.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(symbol.hasAttribute('tabindex')).toBe(false);
    symbol.click();
    fixture.detectChanges();
    expect(state()).toBe('playing');
  });

  it('switches the animations off under reduced motion with rules that outrank the state rules', () => {
    const css = compiledCss('src/app/home/sections/voice-note/voice-note.scss');
    const { inside, outside } = splitMedia(css, 'prefers-reduced-motion: reduce');
    expect(outside).toMatch(/\[data-state="?playing"?\] \.voice__lit\{[^}]*animation:voice-lit/);
    expect(inside).toMatch(/\[data-state="?playing"?\] \.voice__lit[^{]*\{[^}]*animation:none/);
    expect(inside).toMatch(/\[data-state="?playing"?\] \.voice__bars rect:nth-child\(n\)[^{]*\{[^}]*animation:none/);
    expect(inside).not.toContain('!important');
  });

  it('shows a pointer cursor on the round play symbol', () => {
    const css = compiledCss('src/app/home/sections/voice-note/voice-note.scss');
    expect(css).toMatch(/\.voice__play\{[^}]*cursor:pointer/);
  });

  describe('waveform', () => {
    it('has 48 deterministic heights between 0.18 and 1', () => {
      const heights = waveHeights();
      expect(heights.length).toBe(WAVE_BAR_COUNT);
      expect(waveHeights()).toEqual(heights);
      for (const h of heights) {
        expect(h).toBeGreaterThanOrEqual(0.18);
        expect(h).toBeLessThanOrEqual(1);
      }
      expect(new Set(heights.map(h => h.toFixed(2))).size).toBeGreaterThan(20);
      expect(heights[0]).toBeCloseTo(0.18, 5);
    });

    it('turns heights into bars centred on the middle line', () => {
      const bars = waveBars([1, 0.5]);
      expect(bars).toEqual([
        { x: 0, y: 0, height: WAVE_HEIGHT },
        { x: WAVE_BAR_WIDTH + 3, y: WAVE_HEIGHT / 4, height: WAVE_HEIGHT / 2 },
      ]);
      expect(WAVE_WIDTH).toBe(333);
    });

    it('draws a grey and an amber copy of the bars in the markup, hidden from assistive tech', () => {
      render('de');
      const svgs = Array.from(el().querySelectorAll('.voice__wave svg'));
      expect(svgs.length).toBe(2);
      const expected = waveBars(waveHeights());
      for (const svg of svgs) {
        expect(svg.getAttribute('viewBox')).toBe(`0 0 ${WAVE_WIDTH} ${WAVE_HEIGHT}`);
        const rects = Array.from(svg.querySelectorAll('rect'));
        expect(rects.length).toBe(WAVE_BAR_COUNT);
        rects.forEach((rect, i) => {
          expect(Number(rect.getAttribute('x'))).toBe(expected[i].x);
          expect(Number(rect.getAttribute('y'))).toBe(expected[i].y);
          expect(Number(rect.getAttribute('height'))).toBe(expected[i].height);
        });
      }
      expect(q('.voice__lit').contains(svgs[1])).toBe(true);
      expect(q('.voice__wave-row').getAttribute('aria-hidden')).toBe('true');
      expect(q('.voice__wave-row').contains(q('.voice__play'))).toBe(true);
    });
  });
});
