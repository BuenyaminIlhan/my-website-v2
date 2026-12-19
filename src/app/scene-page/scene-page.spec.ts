import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { App } from '../app';
import { LangService } from '../services/lang.service';
import { ScenePage, SceneRecorderApi, SCENE_FORMATS, END_CARD_MS, formatFrom, tradeFrom } from './scene-page';
import { sceneDe } from '../i18n/sections/scene.de';
import { sceneTr } from '../i18n/sections/scene.tr';
import { totalDurationMs } from '../home/sections/scene/scene.timeline';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { stubIntersectionObserver, IntersectionObserverStub } from '../../testing/browser-stubs';

const squash = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();

describe('ScenePage (the recording stand)', () => {
  let io: IntersectionObserverStub;

  beforeEach(() => {
    io = stubIntersectionObserver();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
    const canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  });
  afterEach(() => {
    vi.useRealTimers();
    io.restore();
    document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang], meta').forEach(el => el.remove());
    delete (window as unknown as Record<string, unknown>)['__sceneRecorder'];
  });

  const render = (query: Record<string, string>, lang: Lang = 'de') => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query), data: { lang, pageKey: 'szene' } } } },
      ],
    });
    TestBed.inject(LangService).applyRoute(lang, 'szene');
    const fixture = TestBed.createComponent(ScenePage);
    fixture.detectChanges();
    return { fixture, el: host(fixture) };
  };

  const recorder = () => (window as unknown as { __sceneRecorder: SceneRecorderApi }).__sceneRecorder;

  it('reads trade and format from the address, with a default for anything else', () => {
    expect(tradeFrom('lager')).toBe('lager');
    expect(tradeFrom('x')).toBe('handwerk');
    expect(tradeFrom(null)).toBe('handwerk');
    expect(formatFrom('9x16')).toBe('9x16');
    expect(formatFrom('4x3')).toBe('16x9');
    const { el } = render({ trade: 'buero', format: '1x1' });
    expect(el.querySelector('.cam')?.getAttribute('data-format')).toBe('1x1');
    expect(squash(el.querySelector('.card__title')?.textContent)).toBe(sceneDe.trades.buero.card.title);
    expect(SCENE_FORMATS['1x1']).toEqual({ width: 540, height: 540 });
  });

  it('closes itself to search engines and shows no controls', () => {
    const { el } = render({});
    expect(document.head.querySelector('meta[name="robots"]')?.getAttribute('content')).toBe('noindex, nofollow');
    expect(el.querySelector('.controls, .trades')).toBeNull();
  });

  it('runs by itself on the plan and marks its end with data-scene-done', () => {
    const { fixture, el } = render({});
    const cam = () => el.querySelector('.cam');
    expect(cam()?.hasAttribute('data-scene-done')).toBe(false);
    vi.advanceTimersByTime(totalDurationMs() - 1);
    fixture.detectChanges();
    expect(cam()?.hasAttribute('data-scene-done')).toBe(false);
    vi.advanceTimersByTime(1);
    fixture.detectChanges();
    expect(cam()?.hasAttribute('data-scene-done')).toBe(true);
    expect(el.querySelector('.stage')?.hasAttribute('data-ended')).toBe(true);
  });

  it('says the step text as the caption, in Turkish on softlyx.tr', () => {
    expect(squash(render({}).el.querySelector('.cam__caption')?.textContent)).toBe(sceneDe.steps[0]);
    TestBed.resetTestingModule();
    expect(squash(render({}, 'tr').el.querySelector('.cam__caption')?.textContent)).toBe(sceneTr.steps[0]);
  });

  describe('driven frame by frame (manual=1)', () => {
    it('starts no timer and offers the recorder interface with the whole length', () => {
      render({ manual: '1' });
      expect(vi.getTimerCount()).toBe(0);
      expect(recorder().totalMs).toBe(totalDurationMs() + END_CARD_MS);
    });

    it('shows the step of the plan at any point in time and says when it is done', () => {
      const { el } = render({ manual: '1' });
      const step = () => el.querySelector('.stage')?.getAttribute('data-step');
      expect(recorder().seek(0).done).toBe(false);
      expect(step()).toBe('1');
      recorder().seek(3500);
      expect(step()).toBe('2');
      recorder().seek(3500 + 3500 + 4000 + 100);
      expect(step()).toBe('4');
      expect(squash(el.querySelector('.cam__caption')?.textContent)).toBe(sceneDe.steps[3]);
      expect(recorder().seek(totalDurationMs() + 1000).done).toBe(false);
      expect(step()).toBe('5');
      expect(recorder().seek(totalDurationMs() + END_CARD_MS).done).toBe(true);
      expect(el.querySelector('.stage')?.hasAttribute('data-ended')).toBe(true);
    });

    it('gives the same answer for the same point in time, however often it is asked', () => {
      const { el } = render({ manual: '1' });
      const a = recorder().seek(5000);
      const html = el.innerHTML;
      recorder().seek(9000);
      const b = recorder().seek(5000);
      expect(b).toEqual(a);
      expect(el.innerHTML).toBe(html);
    });

    it('removes the interface when it is taken away', () => {
      const { fixture } = render({ manual: '1' });
      fixture.destroy();
      expect((window as unknown as Record<string, unknown>)['__sceneRecorder']).toBeUndefined();
    });
  });
});

describe('the frame around the recording stand', () => {
  it('leaves out header, footer and the WhatsApp button on the scene page only', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const lang = TestBed.inject(LangService);
    lang.applyRoute('de', 'szene');
    const scene = TestBed.createComponent(App);
    scene.detectChanges();
    expect(host(scene).querySelector('app-site-header, app-site-footer, app-whatsapp-button')).toBeNull();
    expect(host(scene).querySelector('main#main-content')).not.toBeNull();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute('de', 'home');
    const home = TestBed.createComponent(App);
    home.detectChanges();
    expect(host(home).querySelector('app-site-header')).not.toBeNull();
    expect(host(home).querySelector('app-site-footer')).not.toBeNull();
  });
});
