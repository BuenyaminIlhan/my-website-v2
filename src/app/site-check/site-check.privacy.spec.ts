import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteCheck } from './site-check';
import { CHECK_REDUCED_MOTION } from './check-flow';
import { CHECK_TIMELINE } from './check-timeline';
import { EXAMPLE_SITE } from './check-input';
import { LangService } from '../services/lang.service';
import { host } from '../../testing/fixture';

const RUN_LENGTH = CHECK_TIMELINE.find(cue => cue.id === 'result')?.at ?? NaN;

/**
 * What the visitor types stays in the browser. The form is prerendered, so it must
 * not send anything even before Angular has hydrated it and taken over its submit.
 */
describe('SiteCheck privacy', () => {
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
  const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const type = (value: string) => {
    const input = q<HTMLInputElement>('input');
    if (!input) throw new Error('no field');
    input.value = value;
    input.dispatchEvent(new Event('input'));
    settle();
  };
  const click = (selector: string) => {
    const button = q<HTMLButtonElement>(selector);
    if (!button) throw new Error(`no ${selector}`);
    button.focus();
    button.click();
    settle();
  };
  const pressEnter = () => {
    q('input')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    settle();
  };

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe.each(['de', 'en'] as const)('form in %s', lang => {
    beforeEach(() => render(lang));

    it('cannot be sent natively: method dialog, no action, no named control', () => {
      const form = q<HTMLFormElement>('form');
      expect(form?.getAttribute('method')).toBe('dialog');
      expect(form?.hasAttribute('action')).toBe(false);
      expect(form?.closest('dialog')).toBeNull();
      const named = Array.from(form?.querySelectorAll('[name]') ?? []).map(node => node.outerHTML);
      expect(named).toEqual([]);
    });

    it('keeps the label, the id and the autocomplete hint of the field', () => {
      const input = q<HTMLInputElement>('input');
      expect(input?.id).not.toBe('');
      expect(q('label')?.getAttribute('for')).toBe(input?.id);
      expect(input?.getAttribute('autocomplete')).toBe('url');
    });
  });

  describe.each([
    ['de', 'Ein Assistent in einer Minute, am Beispiel gezeigt'],
    ['en', 'An assistant in a minute, shown by example'],
  ] as const)('honesty in %s', (lang, title) => {
    beforeEach(() => render(lang));

    it("promises an example, not an assistant of the visitor's own", () => {
      expect(q('h2')?.textContent?.trim()).toBe(title);
    });

    it('shows a made up address under the reserved .example domain on the stage', () => {
      click('button[type="submit"]');
      vi.advanceTimersByTime(1000);
      settle();
      expect(EXAMPLE_SITE).toBe('muster-sanitaer.example');
      expect(q('.check-wireframe__url')?.textContent?.trim()).toBe(EXAMPLE_SITE);
      expect(q('.check-stage__log')?.textContent).toContain(EXAMPLE_SITE);
    });
  });

  it('makes no network request and sends no form during a full run', () => {
    render();
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const beacon = vi.fn();
    vi.stubGlobal('navigator', { ...navigator, sendBeacon: beacon });
    const socket = vi.fn();
    vi.stubGlobal('WebSocket', socket);
    const source = vi.fn();
    vi.stubGlobal('EventSource', source);
    const openWindow = vi.spyOn(window, 'open').mockImplementation(() => null);
    const open = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const send = vi.spyOn(XMLHttpRequest.prototype, 'send');
    const formSubmit = vi.spyOn(HTMLFormElement.prototype, 'submit').mockImplementation(() => undefined);
    /** Every submit that reaches the document: would the browser have sent it? */
    const sent: string[] = [];
    const watchSubmit = (event: Event) => {
      const form = event.target as HTMLFormElement;
      if (!event.defaultPrevented && form.getAttribute('method') !== 'dialog') sent.push(form.outerHTML);
    };
    document.addEventListener('submit', watchSubmit);

    type('www.beispiel.de');
    click('button[type="submit"]');
    vi.advanceTimersByTime(RUN_LENGTH);
    settle();
    click('.check__restart');
    pressEnter();
    click('.check__skip');
    click('.check__restart');
    q<HTMLFormElement>('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    settle();
    document.removeEventListener('submit', watchSubmit);

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
    expect(socket).not.toHaveBeenCalled();
    expect(source).not.toHaveBeenCalled();
    expect(openWindow).not.toHaveBeenCalled();
    expect(formSubmit).not.toHaveBeenCalled();
    expect(sent).toEqual([]);
  });

  /* Honesty of the frame while the console only plays an example: it is not called
     live, and the hint does not ask for a description that nothing would use. */
  it.each(['de', 'en'] as const)('neither calls the example live nor asks for a description (%s)', lang => {
    render(lang);
    expect(q('.check__brand')?.textContent).not.toMatch(/live/i);
    expect(q('.check__hint')?.textContent).not.toMatch(/tell us|schreiben sie/i);
  });
});
