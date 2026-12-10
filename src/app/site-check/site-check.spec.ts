import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteCheck } from './site-check';
import { CHECK_REDUCED_MOTION, CheckFlow } from './check-flow';
import { CHECK_TIMELINE, CheckCueId } from './check-timeline';
import { LangService } from '../services/lang.service';
import { checkDe } from '../i18n/sections/check.de';
import { checkEn } from '../i18n/sections/check.en';
import { host } from '../../testing/fixture';

const at = (id: CheckCueId): number => CHECK_TIMELINE.find(cue => cue.id === id)?.at ?? NaN;
const RUN_LENGTH = at('result');

describe('SiteCheck', () => {
  let reducedMotion: boolean;
  let fixture: ComponentFixture<SiteCheck>;
  let el: HTMLElement;
  let flow: CheckFlow;

  const render = (lang: 'de' | 'en' = 'de') => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CHECK_REDUCED_MOTION, useValue: () => reducedMotion }],
    });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(SiteCheck);
    TestBed.tick();
    el = host(fixture);
    flow = fixture.debugElement.injector.get(CheckFlow);
    document.body.appendChild(el);
  };

  /** Lets change detection and the after-render hooks run. */
  const settle = () => TestBed.tick();
  const advance = (ms: number) => {
    vi.advanceTimersByTime(ms);
    settle();
  };

  const q = <T extends Element = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const field = () => q<HTMLInputElement>('input');
  const state = () => q('.check')?.getAttribute('data-state');
  const statusText = () => q('[role="status"]')?.textContent?.trim();
  const railItems = () => Array.from(el.querySelectorAll<HTMLLIElement>('.check__rail li'));
  const currentIndex = () => railItems().findIndex(li => li.getAttribute('aria-current') === 'step');
  const doneIndexes = () => railItems().flatMap((li, i) => (li.classList.contains('is-done') ? [i] : []));
  const heading = () => q('.check__result-heading');

  const type = (value: string) => {
    const input = field();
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
    field()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    settle();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    reducedMotion = false;
  });

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe.each([
    ['de', checkDe.frame],
    ['en', checkEn.frame],
  ] as const)('idle in %s', (lang, t) => {
    beforeEach(() => render(lang));

    it('shows title, intro, hint, note and the ready status', () => {
      expect(state()).toBe('idle');
      expect(q('h2')?.textContent?.trim()).toBe(t.title);
      expect(q('.check__intro')?.textContent?.trim()).toBe(t.intro);
      expect(q('.check__hint')?.textContent?.trim()).toBe(t.hint);
      expect(q('.check__note')?.textContent?.trim()).toBe(t.note);
      expect(statusText()).toBe(t.status.idle);
    });

    it('binds a visible label to the field and names the button for an example', () => {
      const label = q<HTMLLabelElement>('label');
      expect(label?.textContent?.trim()).toBe(t.label);
      expect(label?.getAttribute('for')).toBe(field()?.id);
      expect(field()?.getAttribute('placeholder')).toBe(t.placeholder);
      expect(q('button[type="submit"]')?.textContent?.trim()).toBe(t.submit);
    });

    it('previews the four steps in order', () => {
      const items = Array.from(el.querySelectorAll('.check__preview li'), li => li.textContent?.trim());
      expect(items).toEqual([
        `01${t.steps.read}`,
        `02${t.steps.measure}`,
        `03${t.steps.findings}`,
        `04${t.steps.assistant}`,
      ]);
      expect(q('.check__preview')?.getAttribute('aria-label')).toBe(t.previewLabel);
    });
  });

  describe('idle', () => {
    beforeEach(() => render());

    it('sets up the field for an address or a sentence', () => {
      const input = field();
      expect(input?.type).toBe('text');
      expect(input?.getAttribute('autocapitalize')).toBe('off');
      expect(input?.getAttribute('spellcheck')).toBe('false');
      expect(input?.maxLength).toBe(200);
      expect(input?.getAttribute('enterkeyhint')).toBe('go');
      expect(input?.getAttribute('aria-describedby')).toBe(q('.check__hint')?.id);
    });

    it('shows neither skip nor restart', () => {
      expect(q('.check__skip')).toBeNull();
      expect(q('.check__restart')).toBeNull();
      expect(q('[data-slot="stage"]')).toBeNull();
    });

    it('announces the status politely and in one piece', () => {
      expect(q('[role="status"]')?.getAttribute('aria-atomic')).toBe('true');
    });
  });

  describe('start', () => {
    beforeEach(() => render());

    it('starts with the button', () => {
      type('beispiel.de');
      click('button[type="submit"]');
      expect(flow.phase()).toBe('running');
      expect(flow.input()).toEqual({ kind: 'site', site: 'beispiel.de' });
      expect(state()).toBe('running');
      expect(railItems()).toHaveLength(4);
    });

    it('starts with Enter in the field', () => {
      type('Heizung und Bad in Siegburg');
      pressEnter();
      expect(flow.phase()).toBe('running');
      expect(flow.input()).toEqual({ kind: 'description', text: 'Heizung und Bad in Siegburg' });
    });

    it('starts with the example site from an empty field', () => {
      click('button[type="submit"]');
      expect(flow.input()).toEqual({ kind: 'example', site: 'ihr-betrieb.de' });
    });

    it('shows an error for unusable input, keeps the focus in the field and does not start', () => {
      type('beispiel‮.de');
      click('button[type="submit"]');
      expect(flow.phase()).toBe('idle');
      expect(flow.input()).toBeNull();
      expect(q('.check__rail')).toBeNull();
      const error = q('.check__error');
      expect(error?.textContent?.trim()).toBe(checkDe.frame.invalid);
      expect(error?.getAttribute('aria-live')).toBe('assertive');
      expect(field()?.getAttribute('aria-invalid')).toBe('true');
      expect(field()?.getAttribute('aria-describedby')?.split(' ')).toContain(error?.id);
      expect(document.activeElement).toBe(field());
    });

    it('clears the error as soon as the visitor types again', () => {
      type('beispiel‮.de');
      pressEnter();
      expect(q('.check__error')?.textContent?.trim()).not.toBe('');
      type('beispiel.de');
      expect(q('.check__error')?.textContent?.trim()).toBe('');
      expect(field()?.hasAttribute('aria-invalid')).toBe(false);
    });

    it('moves the focus from the vanished button to skip', () => {
      click('button[type="submit"]');
      expect(document.activeElement).toBe(q('.check__skip'));
    });
  });

  describe('running', () => {
    beforeEach(() => {
      render();
      click('button[type="submit"]');
    });

    it('marks the current step on the rail as time goes on', () => {
      expect(currentIndex()).toBe(-1);
      advance(at('read-start'));
      expect(currentIndex()).toBe(0);
      expect(doneIndexes()).toEqual([]);
      advance(at('measure-start') - at('read-start'));
      expect(currentIndex()).toBe(1);
      expect(doneIndexes()).toEqual([0]);
      expect(railItems()[0].querySelector('.sr-only')?.textContent?.trim()).toBe(checkDe.frame.stepDone);
      advance(at('findings-start') - at('measure-start'));
      expect(currentIndex()).toBe(2);
      advance(at('assistant-start') - at('findings-start'));
      expect(currentIndex()).toBe(3);
      expect(doneIndexes()).toEqual([0, 1, 2]);
      advance(at('ready') - at('assistant-start'));
      expect(doneIndexes()).toEqual([0, 1, 2, 3]);
      expect(q('.check__rail')?.getAttribute('data-step')).toBe('3');
    });

    it('changes the status text per step, not per cue', () => {
      const t = checkDe.frame;
      expect(statusText()).toBe(t.status.starting);
      advance(at('read-start'));
      expect(statusText()).toBe('Schritt 1 von 4: Lesen');
      advance(at('pages-read-line') - at('read-start'));
      expect(statusText()).toBe('Schritt 1 von 4: Lesen');
      advance(at('measure-start') - at('pages-read-line'));
      expect(statusText()).toBe('Schritt 2 von 4: Messen');
      advance(at('findings-start') - at('measure-start'));
      expect(statusText()).toBe('Schritt 3 von 4: Auffälligkeiten');
      advance(RUN_LENGTH - at('findings-start'));
      expect(statusText()).toBe(t.status.done);
    });

    it('shows the stage in its slot and the skip button', () => {
      const stage = q('[data-slot="stage"]');
      expect(stage).not.toBeNull();
      expect(stage?.children.length).toBe(1);
      expect(stage?.firstElementChild?.tagName.toLowerCase()).toBe('app-check-stage');
      expect(q('.check__skip')?.textContent?.trim()).toBe(checkDe.frame.skip);
      expect(q('.check__restart')).toBeNull();
      expect(q('form')).toBeNull();
    });

    it('skips to the result and focuses its heading', () => {
      advance(1000);
      click('.check__skip');
      expect(flow.phase()).toBe('done');
      expect(state()).toBe('done');
      expect(document.activeElement).toBe(heading());
      expect(heading()?.getAttribute('tabindex')).toBe('-1');
    });

    it('focuses the result heading when the run ends by itself', () => {
      advance(RUN_LENGTH);
      expect(state()).toBe('done');
      expect(document.activeElement).toBe(heading());
    });

    it('leaves the focus alone when the visitor went on elsewhere', () => {
      const elsewhere = document.createElement('button');
      document.body.appendChild(elsewhere);
      elsewhere.focus();
      advance(RUN_LENGTH);
      expect(state()).toBe('done');
      expect(document.activeElement).toBe(elsewhere);
      elsewhere.remove();
    });

    it('leaves no pending timer when destroyed mid-run', () => {
      advance(2000);
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('running in en', () => {
    beforeEach(() => render('en'));

    it('names the steps and the result in English', () => {
      const t = checkEn.frame;
      click('button[type="submit"]');
      expect(statusText()).toBe(t.status.starting);
      advance(at('measure-start'));
      expect(statusText()).toBe('Step 2 of 4: Measure');
      expect(q('.check__rail')?.getAttribute('aria-label')).toBe(t.railLabel);
      click('.check__skip');
      expect(heading()?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`${t.badge} ${t.resultHeading}`);
      expect(q('.check__restart')?.textContent?.trim()).toBe(t.restart);
    });
  });

  describe('done', () => {
    beforeEach(() => {
      render();
      type('beispiel.de');
      click('button[type="submit"]');
      click('.check__skip');
    });

    it('labels the result as an example, in text and inside the heading', () => {
      const badge = heading()?.querySelector('.check__badge');
      expect(badge?.textContent?.trim()).toBe(checkDe.frame.badge);
      expect(heading()?.textContent?.replace(/\s+/g, ' ').trim()).toBe(
        `${checkDe.frame.badge} ${checkDe.frame.resultHeading}`,
      );
    });

    it('shows the note, the restart button and the result in its slot, but no skip', () => {
      expect(q('.check__note')?.textContent?.trim()).toBe(checkDe.frame.note);
      expect(q('.check__restart')?.textContent?.trim()).toBe(checkDe.frame.restart);
      expect(q('[data-slot="result"] > app-check-result')).not.toBeNull();
      expect(q('.check__skip')).toBeNull();
      expect(statusText()).toBe(checkDe.frame.status.done);
    });

    it('restarts into idle, keeps the typed value and focuses the field', () => {
      click('.check__restart');
      expect(flow.phase()).toBe('idle');
      expect(state()).toBe('idle');
      expect(field()?.value).toBe('beispiel.de');
      expect(document.activeElement).toBe(field());
      expect(statusText()).toBe(checkDe.frame.status.idle);
      expect(q('.check__restart')).toBeNull();
    });
  });

  describe('frame and host', () => {
    beforeEach(() => render());

    it('tells the host when it wants the full width and when not', () => {
      const staged: boolean[] = [];
      fixture.componentInstance.stagedChange.subscribe(value => staged.push(value));
      click('button[type="submit"]');
      click('.check__skip');
      click('.check__restart');
      expect(staged).toEqual([true, false]);
    });

    it('grows the frame from its old box into the new one', () => {
      const frame = q('.check__frame');
      if (!frame) throw new Error('no frame');
      const animate = vi.fn();
      Object.defineProperty(frame, 'animate', { value: animate, configurable: true });
      vi.spyOn(frame, 'getBoundingClientRect')
        .mockReturnValueOnce(new DOMRect(600, 100, 500, 400))
        .mockReturnValue(new DOMRect(100, 700, 1000, 500));
      click('button[type="submit"]');
      expect(animate).toHaveBeenCalledTimes(1);
      const [keyframes, options] = animate.mock.calls[0] as [Keyframe[], KeyframeAnimationOptions];
      expect(keyframes).toEqual([{ transform: 'translate(500px, -600px) scale(0.5, 0.8)' }, { transform: 'none' }]);
      expect(options.duration).toBe(900);
    });

    it('goes straight to the result without animating when motion is reduced', () => {
      reducedMotion = true;
      const frame = q('.check__frame');
      const animate = vi.fn();
      Object.defineProperty(frame, 'animate', { value: animate, configurable: true });
      click('button[type="submit"]');
      expect(state()).toBe('done');
      expect(animate).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(heading());
    });

    it('carries no inline style in any view', () => {
      const styled = () => el.querySelectorAll('[style]').length;
      expect(styled()).toBe(0);
      click('button[type="submit"]');
      advance(at('findings-start'));
      expect(styled()).toBe(0);
      click('.check__skip');
      expect(styled()).toBe(0);
    });

    it('makes no network request during a full run', () => {
      const fetchSpy = vi.fn();
      vi.stubGlobal('fetch', fetchSpy);
      const open = vi.spyOn(XMLHttpRequest.prototype, 'open');
      const send = vi.spyOn(XMLHttpRequest.prototype, 'send');
      type('www.beispiel.de');
      click('button[type="submit"]');
      advance(RUN_LENGTH);
      click('.check__restart');
      pressEnter();
      click('.check__skip');
      expect(fetchSpy).not.toHaveBeenCalled();
      expect(open).not.toHaveBeenCalled();
      expect(send).not.toHaveBeenCalled();
    });
  });
});

describe('restart with the example assistant', () => {
  let fixture: ComponentFixture<SiteCheck>;
  let el: HTMLElement;

  const settle = () => TestBed.tick();
  const click = (selector: string) => {
    const button = el.querySelector<HTMLButtonElement>(selector);
    if (!button) throw new Error(`no ${selector}`);
    button.click();
    settle();
  };
  const bubbles = () => el.querySelectorAll('.chat-log__bubble:not(.chat-log__typing)').length;
  const chips = () => el.querySelectorAll('.chat-log__chip').length;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CHECK_REDUCED_MOTION, useValue: () => true }],
    });
    TestBed.inject(LangService).applyRoute('de', 'vorschau');
    fixture = TestBed.createComponent(SiteCheck);
    TestBed.tick();
    el = host(fixture);
    document.body.appendChild(el);
  });

  afterEach(() => {
    fixture.destroy();
    el.remove();
  });

  it('starts the next run with the greeting and all three questions again', () => {
    click('button[type="submit"]');
    expect([bubbles(), chips()]).toEqual([1, 3]);
    click('.chat-log__chip');
    expect(chips()).toBe(2);
    expect(bubbles()).toBeGreaterThan(1);
    click('.check__restart');
    click('button[type="submit"]');
    expect([bubbles(), chips()]).toEqual([1, 3]);
  });
});
