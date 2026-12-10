import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeSolutions } from './solutions';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { solutionsDe } from '../../../i18n/sections/solutions.de';
import { solutionsEn } from '../../../i18n/sections/solutions.en';
import { voiceNoteDe } from '../../../i18n/sections/voice-note.de';
import { voiceNoteEn } from '../../../i18n/sections/voice-note.en';
import { host } from '../../../../testing/fixture';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../../../testing/browser-stubs';

/** The element must exist; fails the test with a clear message otherwise. */
function must<T>(value: T | null): T {
  if (value === null) throw new Error('expected element is missing');
  return value;
}

describe('HomeSolutions', () => {
  let fixture: ComponentFixture<HomeSolutions>;
  let io: IntersectionObserverStub;

  beforeEach(() => { io = stubIntersectionObserver(); });
  afterEach(() => { io.restore(); vi.unstubAllGlobals(); });

  const render = (lang: 'de' | 'en', reduced = false) => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: REDUCED_MOTION, useValue: () => reduced }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeSolutions);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', solutionsDe, 'Lösungen', 'Zum Beispiel'],
    ['en', solutionsEn, 'Solutions', 'For example'],
  ] as const)('in %s', (lang, text, eyebrow, exampleLabel) => {
    const enquiryPage = lang === 'de' ? '/anfrage-assistent' : '/en/enquiry-assistant';
    const officePage = lang === 'de' ? '/buero-assistent' : '/en/office-assistant';
    const knowledgePage = lang === 'de' ? '/wissens-assistent' : '/en/knowledge-assistant';
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2 and no h1', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`02 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      expect(el.querySelector('section')?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('shows three cards in a list with label, h3, body and example', () => {
      const items = Array.from(el.querySelectorAll('ul.cards > li'));
      expect(items.length).toBe(3);
      items.forEach((li, i) => {
        const card = text.cards[i];
        expect(li.querySelector('.card__label')?.textContent).toBe(card.label);
        expect(li.querySelector('h3')?.textContent).toBe(card.title);
        expect(li.querySelector('.card__body')?.textContent).toBe(card.body);
        expect(li.querySelector('.card__example')?.textContent).toBe(exampleLabel + ' ' + card.example);
        expect(li.querySelectorAll('svg[aria-hidden="true"]').length).toBe(1);
      });
    });

    it('links every card to the page of its solution, below the example', () => {
      const cards = Array.from(el.querySelectorAll('ul.cards .card'));
      const links = cards.map(card => Array.from(card.querySelectorAll('a, button, [tabindex]')));
      expect(links.map(l => l.length)).toEqual([1, 1, 1]);
      [enquiryPage, officePage, knowledgePage].forEach((page, i) => {
        const link = links[i][0] as HTMLAnchorElement;
        expect(link.getAttribute('href')).toBe(page);
        expect(link.textContent?.trim()).toBe(text.cards[i].link?.label);
        expect(link.classList.contains('sx-link')).toBe(true);
        expect(link.previousElementSibling?.matches('.card__example')).toBe(true);
      });
      expect(text.cards[1].link?.label).toBe(lang === 'de' ? 'Mehr zum Büro-Assistenten' : 'More about the office assistant');
      expect(text.cards[2].link?.label).toBe(lang === 'de' ? 'Mehr zum Wissens-Assistenten' : 'More about the knowledge assistant');
    });

    it('shows the voice note example after the cards, inside the section', () => {
      const voice = must(el.querySelector('app-home-voice-note'));
      expect(el.querySelectorAll('app-home-voice-note').length).toBe(1);
      expect(must(el.querySelector('section#loesungen')).contains(voice)).toBe(true);
      expect(voice.previousElementSibling?.matches('ul.cards')).toBe(true);
      const voiceText = lang === 'de' ? voiceNoteDe : voiceNoteEn;
      expect(voice.querySelector('h3')?.textContent).toBe(voiceText.heading);
      expect(voice.querySelectorAll('button').length).toBe(1);
    });
  });

  it('has the German card labels from the prototype', () => {
    const el = render('de');
    const labels = Array.from(el.querySelectorAll('.card__label')).map(n => n.textContent);
    expect(labels).toEqual(['01 Anfragen', '02 Angebote', '03 Wissen']);
  });

  it('is reachable through #loesungen and through the old #offers, one element each', () => {
    const el = render('de');
    expect(el.querySelectorAll('#loesungen').length).toBe(1);
    expect(el.querySelectorAll('#offers').length).toBe(1);
    expect(el.querySelector('section#loesungen')?.classList.contains('sx-section')).toBe(true);
    const anchor = el.querySelector('#offers');
    expect(anchor?.getAttribute('aria-hidden')).toBe('true');
    expect(anchor?.textContent).toBe('');
    expect(el.querySelector('#loesungen')?.contains(anchor)).toBe(true);
  });

  it('carries no inline styles in the markup', () => {
    expect(render('de').querySelectorAll('[style]').length).toBe(0);
  });

  describe('light spot', () => {
    let frames: FrameRequestCallback[];
    let cancelled: number[];
    let issued: number[];

    const stubWindow = (hover: boolean) => {
      frames = [];
      cancelled = [];
      issued = [];
      vi.stubGlobal('matchMedia', (query: string) => ({ matches: hover && query === '(hover: hover)' }));
      let nextId = 1000;
      vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); issued.push(nextId); return nextId++; });
      vi.stubGlobal('cancelAnimationFrame', (id: number) => cancelled.push(id));
    };

    const move = (target: Element, x: number, y: number, pointerType = 'mouse') => {
      const event = new MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y });
      Object.defineProperty(event, 'pointerType', { value: pointerType });
      target.dispatchEvent(event);
    };

    /** Renders with the stubs in place; frames Angular asked for itself are forgotten. */
    const renderQuiet = (reduced = false) => {
      const el = render('de', reduced);
      frames.length = 0;
      cancelled.length = 0;
      return el;
    };

    const flush = () => frames.splice(0).forEach(cb => cb(0));

    it('sets the pointer position on the card once per frame', () => {
      stubWindow(true);
      const el = renderQuiet();
      const card = must(el.querySelector<HTMLElement>('.card'));
      vi.spyOn(card, 'getBoundingClientRect').mockReturnValue({ left: 10, top: 20 } as DOMRect);

      move(must(card.querySelector('h3')), 50, 70);
      move(must(card.querySelector('h3')), 60, 90);
      expect(frames.length).toBe(1);
      expect(card.style.getPropertyValue('--mx')).toBe('');

      flush();
      expect(card.style.getPropertyValue('--mx')).toBe('50px');
      expect(card.style.getPropertyValue('--my')).toBe('70px');
    });

    it('ignores touch and pen pointers and moves outside a card', () => {
      stubWindow(true);
      const el = renderQuiet();
      move(must(el.querySelector('.card')), 5, 5, 'touch');
      move(must(el.querySelector('h2')), 5, 5);
      expect(frames.length).toBe(0);
    });

    it('does nothing on devices that cannot hover', () => {
      stubWindow(false);
      const el = renderQuiet();
      move(must(el.querySelector('.card')), 5, 5);
      expect(frames.length).toBe(0);
    });

    it('does nothing with reduced motion', () => {
      stubWindow(true);
      const el = renderQuiet(true);
      move(must(el.querySelector('.card')), 5, 5);
      expect(frames.length).toBe(0);
    });

    it('removes its listener and the pending frame on destroy', () => {
      stubWindow(true);
      const el = renderQuiet();
      const card = must(el.querySelector('.card'));
      move(card, 5, 5);
      fixture.destroy();
      expect(cancelled).toContain(issued[issued.length - 1]);
      move(card, 9, 9);
      expect(frames.length).toBe(1);
    });
  });
});
