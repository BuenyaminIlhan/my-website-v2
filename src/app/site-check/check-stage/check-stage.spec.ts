import { describe, it, expect, beforeEach, afterEach, vi, type Mock } from 'vitest';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { CHIP_SPOTS, CheckStage, FINDING_CUES, GAUGE_CUES, SPOT_CUES, STAGE_LOG } from './check-stage';
import { CHECK_REDUCED_MOTION, CheckFlow } from '../check-flow';
import { CHECK_TIMELINE, CheckCueId } from '../check-timeline';
import { EXAMPLE_SITE } from '../check-input';
import { CHECK_EXAMPLE_SCORES } from '../check-example';
import { RingGauge } from '../../shared/ring-gauge/ring-gauge';
import { LangService } from '../../services/lang.service';
import { checkDe } from '../../i18n/sections/check.de';
import { checkEn } from '../../i18n/sections/check.en';
import { host } from '../../../testing/fixture';

/** Renders the stage while a run goes, as the frame does; `pinned` keeps it in every phase. */
@Component({
  imports: [CheckStage],
  providers: [CheckFlow],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (flow.phase() === 'running' || pinned()) { <app-check-stage /> }`,
})
class StageHost {
  readonly flow = inject(CheckFlow);
  readonly pinned = signal(false);
}

interface FakeAnimation {
  readonly target: Element;
  readonly keyframes: Keyframe[];
  readonly options: KeyframeAnimationOptions;
  readonly cancel: Mock;
}

/** jsdom has no element.animate; this one records each call. */
function stubAnimate(): FakeAnimation[] {
  const made: FakeAnimation[] = [];
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    writable: true,
    value(this: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      const animation: FakeAnimation = { target: this, keyframes, options, cancel: vi.fn() };
      made.push(animation);
      return animation;
    },
  });
  return made;
}

const at = (id: CheckCueId): number => CHECK_TIMELINE.find(cue => cue.id === id)?.at ?? NaN;
/** Cues the stage does not react to (see the report of task 1.14). */
const UNUSED: readonly CheckCueId[] = ['gauge-verdict-1', 'gauge-verdict-2', 'gauge-verdict-3', 'result'];

describe('CheckStage', () => {
  let reducedMotion: boolean;
  let fixture: ComponentFixture<StageHost>;
  let el: HTMLElement;
  let flow: CheckFlow;
  let now: number;

  const render = (lang: 'de' | 'en' = 'de', pinned = false) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: CHECK_REDUCED_MOTION, useValue: () => reducedMotion }],
    });
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
    fixture = TestBed.createComponent(StageHost);
    fixture.componentInstance.pinned.set(pinned);
    flow = fixture.componentInstance.flow;
    el = host(fixture);
    document.body.appendChild(el);
    TestBed.tick();
  };
  const start = (raw = '') => {
    flow.start(raw);
    now = 0;
    TestBed.tick();
  };
  /** Moves the run to `ms` after its start. */
  const to = (ms: number) => {
    vi.advanceTimersByTime(ms - now);
    now = ms;
    TestBed.tick();
  };

  const q = (selector: string) => el.querySelector<HTMLElement>(selector);
  const all = (selector: string) => Array.from(el.querySelectorAll<HTMLElement>(selector));
  const has = (selector: string, cls: string) => q(selector)?.classList.contains(cls) ?? false;
  const nth = (selector: string, i: number, cls: string) => all(selector)[i]?.classList.contains(cls) ?? false;
  const lines = () => all('.check-stage__line').map(line => line.textContent?.trim());
  const lastLine = () => all('.check-stage__line').at(-1);
  const gauges = () => fixture.debugElement.queryAll(By.directive(RingGauge)).map(d => d.componentInstance as RingGauge);
  const logText = (key: (typeof STAGE_LOG)[number]['key']) => {
    const log = checkDe.stage.log;
    if (key === 'read') return log.read(EXAMPLE_SITE);
    if (key === 'values') return log.values({ mobile: 54, desktop: 91, google: 77 });
    return log[key];
  };

  /** What each cue makes visible. Each check must be false before its cue and true from it on. */
  const effects: Partial<Record<CheckCueId, () => boolean>> = {
    'read-start': () => has('.check-wireframe', 'is-drawn') && lines()[0] === `${logText('read')}`,
    'scan-beam': () => has('.check-wireframe', 'is-scanning'),
    'area-line': () => has('.check-wireframe', 'is-scanned') && lines().includes(logText('area')),
    'measure-start': () => has('.check-stage__scene', 'is-measuring'),
    'assistant-start': () => has('.check-stage__bar', 'is-on'),
    ready: () => has('.check-stage__bar', 'is-ready') && lastLine()?.getAttribute('data-kind') === 'ok',
  };
  for (const entry of STAGE_LOG) {
    const previous = effects[entry.cue];
    effects[entry.cue] = () => (previous?.() ?? true) && lines().includes(logText(entry.key));
  }
  SPOT_CUES.forEach((cue, i) => {
    const chips = CHIP_SPOTS.flatMap((spot, k) => (spot === i ? [k] : []));
    effects[cue] = () => nth('.check-wireframe__spot', i, 'is-on') && chips.every(k => nth('.check-stage__chip', k, 'is-on'));
  });
  GAUGE_CUES.forEach((cue, i) => (effects[cue] = () => gauges()[i]?.active() ?? false));
  FINDING_CUES.forEach((cue, i) => (effects[cue] = () => nth('.check-stage__tag', i, 'is-on')));

  beforeEach(() => {
    vi.useFakeTimers();
    reducedMotion = false;
  });

  afterEach(() => {
    fixture?.destroy();
    el?.remove();
    Reflect.deleteProperty(Element.prototype, 'animate');
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('maps every cue of the timeline except the named ones to a visible change', () => {
    const covered = CHECK_TIMELINE.map(cue => cue.id).filter(id => !UNUSED.includes(id));
    expect(Object.keys(effects).sort()).toEqual([...covered].sort());
  });

  it('shows what each cue triggers exactly when it is reached', () => {
    render();
    start();
    for (const cue of CHECK_TIMELINE) {
      const check = effects[cue.id];
      if (!check) continue;
      to(cue.at - 1);
      expect(check(), `${cue.id} before its time`).toBe(false);
      to(cue.at);
      expect(check(), `${cue.id} at its time`).toBe(true);
    }
  });

  it('starts empty: blank sketch, no lines, nothing lit', () => {
    render();
    start();
    expect(has('.check-wireframe', 'is-drawn')).toBe(false);
    expect(lines()).toEqual([]);
    expect(all('.is-on')).toHaveLength(0);
    expect(gauges().map(gauge => gauge.active())).toEqual([false, false, false]);
  });

  it('shows the example address even when the visitor typed another one', () => {
    render();
    start('www.beispiel.de');
    to(at('read-start'));
    expect(q('.check-wireframe__url')?.textContent?.trim()).toBe(EXAMPLE_SITE);
    expect(lines()[0]).toBe(`lese ${EXAMPLE_SITE}`);
    to(at('ready'));
    expect(el.textContent).not.toContain('beispiel');
  });

  it('gives the gauges the example scores and switches them on one after the other', () => {
    render();
    start();
    expect(gauges().map(gauge => gauge.value())).toEqual(CHECK_EXAMPLE_SCORES.map(score => score.value));
    expect(gauges().map(gauge => gauge.label())).toEqual([
      'Tempo auf dem Handy',
      'Tempo am Rechner',
      'Auffindbarkeit bei Google',
    ]);
    const active = () => gauges().map(gauge => gauge.active());
    to(at('gauge-1'));
    expect(active()).toEqual([true, false, false]);
    to(at('gauge-2'));
    expect(active()).toEqual([true, true, false]);
    to(at('gauge-3'));
    expect(active()).toEqual([true, true, true]);
    // The ring shows its verdict when its count ends, 1.7 s after it switched on.
    to(at('gauge-3') + 1800);
    expect(gauges().map(gauge => [gauge.shown(), gauge.done(), gauge.verdict()])).toEqual([
      [54, true, 'ausbaufähig'],
      [91, true, 'gut'],
      [77, true, 'ausbaufähig'],
    ]);
  });

  it('types the log with commands, output and a cursor on the newest line', () => {
    render();
    start();
    to(at('ready'));
    expect(lines()).toEqual(STAGE_LOG.map(entry => logText(entry.key)));
    const items = all('.check-stage__line');
    expect(items.map(item => item.getAttribute('data-kind'))).toEqual(STAGE_LOG.map(entry => entry.kind));
    expect(items.map(item => item.classList.contains('is-current'))).toEqual(STAGE_LOG.map((_, i) => i === STAGE_LOG.length - 1));
    expect(items.map(item => item.classList.contains('is-long'))).toEqual(STAGE_LOG.map(entry => logText(entry.key).length > 20));
  });

  describe.each([
    ['de', checkDe.stage],
    ['en', checkEn.stage],
  ] as const)('texts in %s', (lang, t) => {
    beforeEach(() => {
      render(lang);
      start();
      to(at('ready'));
    });

    it('fills the profile, the tags and the bar', () => {
      expect(all('.check-stage__key').map(key => key.textContent?.trim())).toEqual([t.servicesLabel, t.areaLabel]);
      expect(all('.check-stage__chip').map(chip => chip.textContent?.trim())).toEqual([...t.services, ...t.area]);
      expect(all('.check-stage__tag').map(tag => tag.textContent?.trim())).toEqual([...t.findings]);
      expect(q('.check-stage__bar-label')?.textContent?.trim()).toBe(`${t.assistantBusy} ${t.assistantReady}`);
      expect(gauges().map(gauge => gauge.label())).toEqual(CHECK_EXAMPLE_SCORES.map(score => t.gauges[score.id]));
    });

    it('writes the example values into the log', () => {
      expect(lines()).toContain(t.log.values({ mobile: 54, desktop: 91, google: 77 }));
      expect(lines()[0]).toBe(t.log.read(EXAMPLE_SITE));
    });
  });

  describe('keywords flying into the profile', () => {
    let made: FakeAnimation[];
    const flights = () => made.filter(animation => animation.target.classList.contains('check-stage__chip'));

    beforeEach(() => {
      made = stubAnimate();
      render();
      start();
    });

    it('measures a lit place and its keyword once, then animates from there', () => {
      to(at('highlight-1') - 1);
      const spot = all('.check-wireframe__spot')[0];
      const chip = all('.check-stage__chip')[0];
      const spotRead = vi.spyOn(spot, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 200, 172, 84));
      const chipRead = vi.spyOn(chip, 'getBoundingClientRect').mockReturnValue(new DOMRect(700, 50, 80, 32));
      to(at('highlight-1'));
      expect(spotRead).toHaveBeenCalledTimes(1);
      expect(chipRead).toHaveBeenCalledTimes(1);
      expect(flights()).toHaveLength(1);
      const [flight] = flights();
      expect(flight.target).toBe(chip);
      expect(flight.keyframes).toEqual([
        { transform: 'translate3d(-554.0px, 176.0px, 0) scale(.55)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ]);
      expect(flight.options).toMatchObject({ duration: 950, delay: 0, fill: 'backwards' });
      window.dispatchEvent(new Event('resize'));
      to(at('highlight-1') + 500);
      expect(spotRead).toHaveBeenCalledTimes(1);
      expect(chipRead).toHaveBeenCalledTimes(1);
    });

    it('sends the three towns from the service area one after the other', () => {
      to(at('highlight-4'));
      const towns = all('.check-stage__chip').slice(3);
      const last = flights().slice(-3);
      expect(last.map(flight => flight.target)).toEqual(towns);
      expect(last.map(flight => flight.options.delay)).toEqual([0, 90, 180]);
      expect(flights()).toHaveLength(6);
    });
  });

  describe('cleanup', () => {
    let made: FakeAnimation[];

    beforeEach(() => {
      made = stubAnimate();
      render();
      start();
      to(at('gauge-2') + 100);
      expect(made.length).toBeGreaterThan(30);
      expect(vi.getTimerCount()).toBeGreaterThan(0);
    });

    it('leaves no animation or timer behind when the run is skipped', () => {
      flow.skip();
      TestBed.tick();
      expect(q('app-check-stage')).toBeNull();
      expect(made.every(animation => animation.cancel.mock.calls.length > 0)).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('leaves no animation or timer behind when destroyed mid-run', () => {
      fixture.destroy();
      expect(made.every(animation => animation.cancel.mock.calls.length > 0)).toBe(true);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  it('shows its final state at once with reduced motion, with nothing pending', () => {
    const made = stubAnimate();
    reducedMotion = true;
    render('de', true);
    start();
    expect(flow.phase()).toBe('done');
    expect(has('.check-stage__scene', 'is-measuring')).toBe(true);
    expect(has('.check-stage__bar', 'is-ready')).toBe(true);
    expect(lines()).toHaveLength(STAGE_LOG.length);
    expect(all('.check-stage__chip.is-on')).toHaveLength(6);
    expect(all('.check-stage__tag.is-on')).toHaveLength(4);
    expect(gauges().map(gauge => gauge.shown())).toEqual([54, 91, 77]);
    expect(made).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('is hidden from assistive tech and holds nothing focusable', () => {
    render();
    start();
    to(at('ready'));
    expect(q('.check-stage')?.getAttribute('aria-hidden')).toBe('true');
    expect(all('a, button, input, select, textarea, [tabindex]')).toHaveLength(0);
  });

  it.each([
    ['with', true],
    ['without', false],
  ])('carries no inline style at any cue, %s element.animate', (_, animate) => {
    if (animate) stubAnimate();
    render();
    start();
    for (const cue of CHECK_TIMELINE.filter(c => c.id !== 'result')) {
      to(cue.at);
      expect(el.querySelectorAll('[style]').length, cue.id).toBe(0);
    }
  });

  it('makes no network request during a run', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const open = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const send = vi.spyOn(XMLHttpRequest.prototype, 'send');
    render();
    start('www.beispiel.de');
    to(at('result'));
    expect(flow.phase()).toBe('done');
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });
});
