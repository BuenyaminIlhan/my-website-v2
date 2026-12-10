import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { AUTO_DELAY_MS, AUTO_THRESHOLD, HomeDeskSwitch, NOTE_TARGETS, REPLAY_DELAY_MS } from './desk-switch';
import { LangService } from '../../../services/lang.service';
import { REDUCED_MOTION } from '../../../motion/reduced-motion';
import { deskSwitchDe } from '../../../i18n/sections/desk-switch.de';
import { deskSwitchEn } from '../../../i18n/sections/desk-switch.en';
import { host } from '../../../../testing/fixture';
import { stubIntersectionObserver, IntersectionObserverStub, StubbedIntersectionObserver } from '../../../../testing/browser-stubs';

/** The element must exist; fails the test with a clear message otherwise. */
function must<T>(value: T | null | undefined): T {
  if (value === null || value === undefined) throw new Error('expected element is missing');
  return value;
}

const squash = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();

describe('HomeDeskSwitch', () => {
  let fixture: ComponentFixture<HomeDeskSwitch>;
  let io: IntersectionObserverStub;
  let reduced: boolean;

  beforeEach(() => {
    io = stubIntersectionObserver();
    reduced = false;
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  });
  afterEach(() => {
    vi.useRealTimers();
    io.restore();
  });

  const render = (lang: 'de' | 'en' = 'de') => {
    TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => reduced }] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeDeskSwitch);
    fixture.detectChanges();
    return host(fixture);
  };

  const desk = (el: HTMLElement) => must(el.querySelector<HTMLElement>('.desk'));
  const buttons = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLButtonElement>('.sw button'));
  const notes = (el: HTMLElement) => must(el.querySelector<HTMLElement>('ul.notes'));
  const list = (el: HTMLElement) => must(el.querySelector<HTMLElement>('ol.list'));
  const pressed = (el: HTMLElement) => buttons(el).map(b => b.getAttribute('aria-pressed'));
  const deskObserver = (el: HTMLElement): StubbedIntersectionObserver | undefined =>
    io.instances.find(o => o.observed.includes(desk(el)));
  const press = (button: HTMLButtonElement) => { button.click(); fixture.detectChanges(); };
  const wait = (ms: number) => { vi.advanceTimersByTime(ms); fixture.detectChanges(); };

  describe.each([
    ['de', deskSwitchDe],
    ['en', deskSwitchEn],
  ] as const)('in %s', (lang, text) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with eyebrow, one h2, lead and no h1', () => {
      expect(squash(el.querySelector('.sx-eyebrow')?.textContent)).toBe(`01 ${text.eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelector('.sx-lead')?.textContent).toBe(text.lead);
      expect(el.querySelectorAll('h1').length).toBe(0);
      expect(el.querySelector('section#ablauf')?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
      expect(el.querySelector('section#ablauf')?.classList.contains('sx-section')).toBe(true);
    });

    it('labels the switch as a group of two buttons', () => {
      const group = must(el.querySelector('.sw'));
      expect(group.getAttribute('role')).toBe('group');
      expect(group.getAttribute('aria-label')).toBe(text.switchLabel);
      expect(buttons(el).map(b => b.textContent?.trim())).toEqual([text.today, text.withSoftlyx]);
    });

    it('has all five notes and all four rows in the markup, both at once', () => {
      const noteItems = Array.from(notes(el).querySelectorAll('li.note'));
      expect(noteItems.map(n => squash(n.textContent))).toEqual(text.notes.map(n => `${n.source} ${n.text}`));
      const rows = Array.from(list(el).querySelectorAll('li.row'));
      expect(rows.map(r => squash(r.textContent))).toEqual(
        text.rows.map((r, i) => `0${i + 1} ${r.title} ${r.status}`),
      );
      expect(list(el).getAttribute('aria-label')).toBe(text.listLabel);
    });

    it('names the notes with the desk caption and shows both captions as decoration', () => {
      const captions = Array.from(el.querySelectorAll('.desk-k'));
      expect(captions.map(c => c.textContent)).toEqual([text.deskCaption, text.listCaption]);
      captions.forEach(c => expect(c.getAttribute('aria-hidden')).toBe('true'));
      const labelId = must(notes(el).getAttribute('aria-labelledby'));
      expect(el.querySelector(`#${labelId}`)?.textContent).toBe(text.deskCaption);
    });
  });

  it('keeps the German copy of the prototype', () => {
    const el = render('de');
    expect(squash(el.querySelector('h2')?.textContent)).toBe('Aus Durcheinander wird ein Ablauf');
    expect(buttons(el).map(b => b.textContent?.trim())).toEqual(['Heute', 'Mit Softlyx']);
    expect(squash(notes(el).textContent)).toContain('Zettel Schmitz zurückrufen!');
    expect(squash(list(el).textContent)).toContain('02 Angebot Bad Schmitz Entwurf wartet auf Ihre Freigabe');
  });

  it('words the sorted rows so that sending and ordering stay with the owner', () => {
    expect(deskSwitchDe.rows[2]).toEqual({ title: 'Rückruf Schmitz', status: 'eingeplant, heute um 9 Uhr', waiting: false });
    expect(deskSwitchDe.rows[3]).toEqual({ title: 'Fliesen', status: 'Bestellung vorbereitet, wartet auf Ihr Okay', waiting: true });
    expect(deskSwitchEn.rows[2]).toEqual({ title: 'Call Schmitz back', status: 'scheduled for 9 am today', waiting: false });
    expect(deskSwitchEn.rows[3]).toEqual({ title: 'Tiles', status: 'order prepared, waiting for your okay', waiting: true });
  });

  it.each(['de', 'en'] as const)('marks the waiting rows with the dot and the done rows with the tick in %s', lang => {
    const el = render(lang);
    const rows = Array.from(list(el).querySelectorAll('li.row'));
    expect(rows.map(r => r.querySelectorAll('.pd').length)).toEqual([0, 1, 0, 1]);
    expect(rows.map(r => r.querySelectorAll('.ck').length)).toEqual([1, 0, 1, 0]);
    const text = lang === 'de' ? deskSwitchDe : deskSwitchEn;
    expect(text.rows.map(r => r.waiting)).toEqual([false, true, false, true]);
    rows.forEach((r, i) => {
      if (text.rows[i].waiting) expect(squash(r.textContent)).toMatch(/wartet|waiting/);
    });
  });

  it('sends each note to the row named in the prototype', () => {
    const el = render();
    const targets = Array.from(el.querySelectorAll('li.note')).map(n => Number(n.getAttribute('data-to')));
    expect(targets).toEqual([2, 0, 2, 1, 3]);
    expect(targets).toEqual([...NOTE_TARGETS]);
  });

  it('draws decorative icons only: five source icons, two checks and two pending dots', () => {
    const el = render();
    expect(el.querySelectorAll('.note svg[aria-hidden="true"]').length).toBe(5);
    expect(el.querySelectorAll('.row svg[aria-hidden="true"]').length).toBe(4);
    expect(el.querySelectorAll('.row .ck').length).toBe(2);
    expect(el.querySelectorAll('.row:nth-child(2) .pd').length).toBe(1);
    expect(el.querySelectorAll('.row:nth-child(4) .pd').length).toBe(1);
    expect(el.querySelectorAll('svg:not([aria-hidden="true"])').length).toBe(0);
  });

  describe('states', () => {
    it('starts on "Heute": first button pressed, notes exposed, list hidden from assistive tech', () => {
      const el = render();
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(el.querySelector('.sw')?.getAttribute('data-mode')).toBe('heute');
      expect(pressed(el)).toEqual(['true', 'false']);
      expect(notes(el).hasAttribute('aria-hidden')).toBe(false);
      expect(list(el).getAttribute('aria-hidden')).toBe('true');
    });

    it('switches to "Mit Softlyx": list exposed, notes hidden, and back again', () => {
      const el = render();
      const [today, withSoftlyx] = buttons(el);
      press(withSoftlyx);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
      expect(pressed(el)).toEqual(['false', 'true']);
      expect(notes(el).getAttribute('aria-hidden')).toBe('true');
      expect(list(el).hasAttribute('aria-hidden')).toBe(false);

      press(today);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(pressed(el)).toEqual(['true', 'false']);
      expect(notes(el).hasAttribute('aria-hidden')).toBe(false);
      expect(list(el).getAttribute('aria-hidden')).toBe('true');
    });

    it('exposes both parts to assistive tech before the browser takes over (prerendered state)', () => {
      const el = render();
      fixture.componentInstance.live.set(false);
      fixture.detectChanges();
      expect(notes(el).hasAttribute('aria-hidden')).toBe(false);
      expect(list(el).hasAttribute('aria-hidden')).toBe(false);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('uses native buttons that the keyboard reaches and activates, and keeps focus on them', () => {
      const el = render();
      const [, withSoftlyx] = buttons(el);
      buttons(el).forEach(b => {
        expect(b.type).toBe('button');
        expect(b.hasAttribute('tabindex')).toBe(false);
        expect(b.disabled).toBe(false);
        expect(b.getAttribute('aria-controls')).toBe(desk(el).id);
      });
      withSoftlyx.focus();
      expect(document.activeElement).toBe(withSoftlyx);
      // Enter and Space on a native button fire click; jsdom does not synthesise that step.
      press(withSoftlyx);
      expect(pressed(el)).toEqual(['false', 'true']);
      expect(document.activeElement).toBe(withSoftlyx);
    });

    it('replays the flight when "Mit Softlyx" is pressed again, without changing the announced state', () => {
      const el = render();
      const [, withSoftlyx] = buttons(el);
      press(withSoftlyx);
      press(withSoftlyx);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(pressed(el)).toEqual(['false', 'true']);
      expect(list(el).hasAttribute('aria-hidden')).toBe(false);
      wait(REPLAY_DELAY_MS);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
    });

    it('carries no inline styles in the markup, in either state', () => {
      const el = render();
      expect(el.querySelectorAll('[style]').length).toBe(0);
      press(buttons(el)[1]);
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });
  });

  describe('automatic switch', () => {
    it('switches once, after a pause, when the desk comes into view, without moving focus', () => {
      const el = render();
      const observer = must(deskObserver(el));
      const before = document.activeElement;
      observer.trigger(true);
      expect(observer.disconnected).toBe(false);
      wait(AUTO_DELAY_MS - 1);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      wait(1);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
      expect(observer.disconnected).toBe(true);
      expect(pressed(el)).toEqual(['false', 'true']);
      expect(document.activeElement).toBe(before);

      press(buttons(el)[0]);
      observer.trigger(true);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('waits while the desk is out of view', () => {
      const el = render();
      const observer = must(deskObserver(el));
      observer.trigger(false);
      wait(AUTO_DELAY_MS * 2);
      expect(observer.disconnected).toBe(false);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('never happens after the visitor used the switch', () => {
      const el = render();
      const observer = must(deskObserver(el));
      press(buttons(el)[0]);
      expect(observer.disconnected).toBe(true);
      observer.trigger(true);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('is cancelled when the visitor switches during the pause', () => {
      const el = render();
      must(deskObserver(el)).trigger(true);
      press(buttons(el)[0]);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is cancelled when the desk leaves the view during the pause, and starts again when it returns', () => {
      const el = render();
      const observer = must(deskObserver(el));
      observer.trigger(true);
      wait(AUTO_DELAY_MS - 1);
      observer.trigger(false);
      expect(vi.getTimerCount()).toBe(0);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(observer.disconnected).toBe(false);

      observer.trigger(true);
      wait(AUTO_DELAY_MS - 1);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      wait(1);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
    });

    it('does not start the pause while less than the threshold of the desk is visible', () => {
      const el = render();
      const observer = must(deskObserver(el));
      observer.trigger(true, AUTO_THRESHOLD - 0.25);
      expect(vi.getTimerCount()).toBe(0);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('cancels the running pause when the desk drops below the threshold but stays partly visible', () => {
      const el = render();
      const observer = must(deskObserver(el));
      observer.trigger(true, 1);
      expect(vi.getTimerCount()).toBe(1);
      observer.trigger(true, AUTO_THRESHOLD - 0.25);
      expect(vi.getTimerCount()).toBe(0);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('starts the pause when exactly the threshold is visible', () => {
      const el = render();
      must(deskObserver(el)).trigger(true, AUTO_THRESHOLD);
      wait(AUTO_DELAY_MS);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
    });

    it('is skipped for good when the focus is inside the section as it would fire', () => {
      const el = render();
      const observer = must(deskObserver(el));
      observer.trigger(true);
      buttons(el)[0].focus();
      expect(document.activeElement).toBe(buttons(el)[0]);
      wait(AUTO_DELAY_MS);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
      expect(observer.disconnected).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('reduced motion', () => {
    beforeEach(() => { reduced = true; });

    it('does not switch by itself and sets up no observer', () => {
      const el = render();
      expect(deskObserver(el)).toBeUndefined();
      io.triggerAll(true);
      wait(AUTO_DELAY_MS * 2);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });

    it('jumps straight to the chosen state, with no replay and no timer', () => {
      const el = render();
      const [, withSoftlyx] = buttons(el);
      press(withSoftlyx);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
      press(withSoftlyx);
      expect(desk(el).getAttribute('data-mode')).toBe('mit');
      expect(vi.getTimerCount()).toBe(0);
    });

    it('skips a pending automatic switch when the preference changes during the pause', () => {
      reduced = false;
      const el = render();
      must(deskObserver(el)).trigger(true);
      reduced = true;
      wait(AUTO_DELAY_MS);
      expect(desk(el).getAttribute('data-mode')).toBe('heute');
    });
  });

  describe('cleanup', () => {
    it('disconnects the observer on destroy', () => {
      const el = render();
      const observer = must(deskObserver(el));
      fixture.destroy();
      expect(observer.disconnected).toBe(true);
    });

    it('clears the pending automatic switch on destroy', () => {
      const el = render();
      must(deskObserver(el)).trigger(true);
      expect(vi.getTimerCount()).toBe(1);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('clears the pending replay on destroy', () => {
      const el = render();
      const [, withSoftlyx] = buttons(el);
      press(withSoftlyx);
      press(withSoftlyx);
      expect(vi.getTimerCount()).toBe(1);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
