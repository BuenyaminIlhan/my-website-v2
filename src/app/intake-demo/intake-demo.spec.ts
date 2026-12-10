import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IntakeDemo } from './intake-demo';
import { REDUCED_MOTION } from '../motion/reduced-motion';
import { MotionPause } from '../motion/motion-pause';
import { LangService } from '../services/lang.service';
import type { Lang } from '../i18n/translations';
import { FLOW_TIMING, lastStep } from './intake-flow';
import { host } from '../../testing/fixture';
import { type IntersectionObserverStub, stubIntersectionObserver } from '../../testing/browser-stubs';

interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    readdirSync(path: string, options: { recursive: true }): string[];
    readFileSync(path: string, encoding: 'utf8'): string;
  };
}
const nodeProcess = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = nodeProcess.getBuiltinModule('node:fs');

const words = (el: Element | null | undefined): string => el?.textContent?.replace(/[ \t\n\r]+/g, ' ').trim() ?? '';
const FULL_RUN = (flow: keyof typeof FLOW_TIMING): number => FLOW_TIMING[flow].delays.reduce((a, b) => a + b, 0) + 10;

describe('IntakeDemo', () => {
  let io: IntersectionObserverStub;
  let reduced = false;
  let fixture: ComponentFixture<IntakeDemo>;
  let el: HTMLElement;

  async function setup(lang: Lang = 'de'): Promise<void> {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: REDUCED_MOTION, useValue: () => reduced }],
    });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(IntakeDemo);
    el = host(fixture);
    fixture.detectChanges();
    await fixture.whenStable();
  }

  const render = async (): Promise<void> => {
    fixture.detectChanges();
    await fixture.whenStable();
  };
  const button = (label: string): HTMLButtonElement => {
    const found = [...el.querySelectorAll('button')].find((b) => words(b) === label);
    if (!found) throw new Error(`no button "${label}"`);
    return found;
  };
  const pressed = (selector: string): string[] =>
    [...el.querySelectorAll(`${selector}[aria-pressed="true"]`)].map((b) => words(b));
  const status = (): string => words(el.querySelector('.intake__status'));
  const announced = (): string => words(el.querySelector('[role="status"]'));
  const step = (): number => fixture.componentInstance.run.step();

  beforeEach(() => {
    reduced = false;
    io = stubIntersectionObserver();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    io.restore();
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'visible' });
  });

  describe('as the page arrives', () => {
    beforeEach(() => setup());

    it('shows the finished first flow: trades, invoice, every field filled, the approval there', () => {
      expect(pressed('.trade')).toEqual(['Handwerk']);
      expect(pressed('.flow')).toEqual(['Rechnung']);
      expect(el.querySelector('app-intake-paper')).not.toBeNull();
      expect(el.querySelectorAll('app-intake-record .row:not(.is-on)')).toHaveLength(0);
      expect(el.querySelector('app-intake-record .go.is-on')).not.toBeNull();
      expect(status()).toBe('Handwerk, Rechnung: fertig');
    });

    it('marks all steps but the last as done and the last as current', () => {
      const rail = [...el.querySelectorAll('.rail li')];
      expect(rail.map((li) => li.classList.contains('is-done'))).toEqual([true, true, true, false]);
      expect(rail[3]?.getAttribute('aria-current')).toBe('step');
    });

    it('announces nothing the visitor did not ask for', () => {
      expect(announced()).toBe('');
      expect(el.querySelector('.intake__status')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('offers the picture as one image that points to the text version, with nothing to press inside', () => {
      const stage = el.querySelector('.stage');
      expect(stage?.getAttribute('role')).toBe('img');
      expect(stage?.getAttribute('aria-label')).toBe('Beispielbild: Rechnung, Handwerk. Derselbe Ablauf steht unter „Als Text lesen“.');
      expect(stage?.querySelectorAll('a, button, input, select, textarea, [tabindex]')).toHaveLength(0);
      for (const b of el.querySelectorAll('.trade, .flow')) expect(b.getAttribute('aria-controls')).toBe(stage?.id);
    });

    it('tells the same flow as text: what came in, what the AI read, what is in the system, what to check', () => {
      const details = el.querySelector('details.astext');
      expect(words(details?.querySelector('summary'))).toBe('Als Text lesen');
      expect([...(details?.querySelectorAll('dt') ?? [])].map(words)).toEqual(['Kommt herein', 'Die KI liest', 'Im System', 'Bitte prüfen']);
      expect(words(details?.querySelector('h3'))).toContain('Handwerk');
      expect(words(details)).toContain('371,28\u00a0€');
    });

    it('labels its groups of buttons', () => {
      const groups = [...el.querySelectorAll('[role="group"]')].map((g) => g.getAttribute('aria-label'));
      expect(groups).toEqual(['Zeigen für:', 'Beispiel wählen']);
    });
  });

  describe('in the browser', () => {
    beforeEach(() => setup());

    it('plays the first flow once when the frame comes into view', async () => {
      expect(io.instances).toHaveLength(1);
      io.triggerAll(true);
      await render();
      expect(fixture.componentInstance.run.running()).toBe(true);
      expect(step()).toBe(-1);
      expect(status()).toBe('Handwerk, Rechnung: startet');
      await vi.advanceTimersByTimeAsync(FULL_RUN('invoice'));
      await render();
      expect(step()).toBe(lastStep('invoice'));
      expect(announced()).toBe('');
      io.triggerAll(false);
      io.triggerAll(true);
      expect(fixture.componentInstance.run.running()).toBe(false);
    });

    it('does not play for a sliver of the frame or on a hidden page', () => {
      io.triggerAll(true, 0.1);
      expect(fixture.componentInstance.run.running()).toBe(false);
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      io.triggerAll(true);
      expect(fixture.componentInstance.run.running()).toBe(false);
    });

    it('shows a flow finished as soon as nobody can see it', async () => {
      io.triggerAll(true);
      await vi.advanceTimersByTimeAsync(1000);
      expect(fixture.componentInstance.run.running()).toBe(true);
      Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
      document.dispatchEvent(new Event('visibilitychange'));
      expect(fixture.componentInstance.run.running()).toBe(false);
      expect(step()).toBe(lastStep('invoice'));
    });

    it('plays the chosen kind of business and flow and announces the finished flow', async () => {
      button('Kurier und Transport').click();
      await render();
      expect(pressed('.trade')).toEqual(['Kurier und Transport']);
      expect(status()).toBe('Kurier, Rechnung: startet');
      expect(announced()).toBe('');
      button('Sprachnotiz').click();
      await render();
      expect(pressed('.flow')).toEqual(['Sprachnotiz']);
      expect(el.querySelector('app-intake-voice')).not.toBeNull();
      expect(el.querySelector('app-intake-paper')).toBeNull();
      await vi.advanceTimersByTimeAsync(FULL_RUN('note'));
      await render();
      expect(status()).toBe('Kurier, Sprachnotiz: fertig');
      expect(announced()).toBe('Kurier, Sprachnotiz: fertig');
    });

    it('moves the rail with the flow', async () => {
      button('Anfrage').click();
      await vi.advanceTimersByTimeAsync(FLOW_TIMING.request.delays[0] + 1);
      await render();
      const current = () => [...el.querySelectorAll('.rail li')].findIndex((li) => li.getAttribute('aria-current') === 'step');
      expect(current()).toBe(0);
      expect(status()).toBe('Handwerk, Anfrage: Eingang');
      await vi.advanceTimersByTimeAsync(FLOW_TIMING.request.delays[1]);
      await render();
      expect(current()).toBe(1);
    });

    it('watches the flow again on request', async () => {
      button('Nochmal ansehen').click();
      await render();
      expect(fixture.componentInstance.run.running()).toBe(true);
      expect(el.querySelectorAll('app-intake-record .row.is-on')).toHaveLength(0);
    });

    it('stops every timer and the observer when it goes', async () => {
      button('Anfrage').click();
      await render();
      expect(vi.getTimerCount()).toBeGreaterThan(0);
      fixture.destroy();
      expect(vi.getTimerCount()).toBe(0);
      expect(io.instances[0]?.disconnected).toBe(true);
    });

    it('shows the flow finished when motion is paused in the footer while it plays', async () => {
      button('Anfrage').click();
      await render();
      TestBed.inject(MotionPause).toggle();
      expect(fixture.componentInstance.run.running()).toBe(false);
      expect(step()).toBe(lastStep('request'));
      TestBed.inject(MotionPause).toggle();
    });
  });

  describe('without motion', () => {
    beforeEach(async () => {
      reduced = true;
      await setup();
    });

    it('never plays by itself', () => {
      io.triggerAll(true);
      expect(fixture.componentInstance.run.running()).toBe(false);
    });

    it('shows every choice finished at once and announces it', async () => {
      button('Einzelhandel').click();
      await render();
      expect(fixture.componentInstance.run.running()).toBe(false);
      expect(vi.getTimerCount()).toBe(0);
      expect(el.querySelectorAll('app-intake-record .row:not(.is-on)')).toHaveLength(0);
      expect(announced()).toBe('Handel, Rechnung: fertig');
    });
  });

  it('speaks English on the English page', async () => {
    await setup('en');
    expect(words(el.querySelector('.intake__title'))).toBe('From inbox to task');
    expect(pressed('.trade')).toEqual(['Trades']);
    expect(pressed('.flow')).toEqual(['Invoice']);
    expect(words(el.querySelector('details summary'))).toBe('Read as text');
    expect(words(el.querySelector('details'))).toContain('€371.28');
    expect(words(el.querySelector('.intake__again'))).toBe('Watch again');
    expect(el.querySelector('.stage')?.getAttribute('aria-label')).toContain('Read as text');
  });

  it('keeps clear of NgZone: the site runs without zone.js', () => {
    const dir = `${nodeProcess.cwd()}/src/app/intake-demo`;
    const sources = fs.readdirSync(dir, { recursive: true }).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'));
    expect(sources.length).toBeGreaterThan(5);
    for (const file of sources) expect(fs.readFileSync(`${dir}/${file}`, 'utf8'), file).not.toMatch(/NgZone|zone\.js/);
  });
});
