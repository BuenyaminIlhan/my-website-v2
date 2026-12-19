import { ChangeDetectionStrategy, Component, ApplicationRef, DestroyRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { sceneDe } from '../i18n/sections/scene.de';
import { sceneTr } from '../i18n/sections/scene.tr';
import { SCENE_TRADES, SceneTrade } from '../i18n/sections/scene.types';
import { SCENE_PAGE_KEY, urlPathsFor } from '../i18n/route-map';
import { SceneMode, SceneStage } from '../home/sections/scene/scene-stage';
import { DEFAULT_TRADE, LAST_STEP, SceneStepNumber, stepAt, totalDurationMs } from '../home/sections/scene/scene.timeline';

/** The three picture formats of the videos and the size of the picture in CSS pixels; the recorder shows it at twice the size. */
export const SCENE_FORMATS = {
  '16x9': { width: 960, height: 540 },
  '9x16': { width: 540, height: 960 },
  '1x1': { width: 540, height: 540 },
} as const;
export type SceneFormat = keyof typeof SCENE_FORMATS;
export const DEFAULT_FORMAT: SceneFormat = '16x9';

/** How long the closing card (logo, sentence, address) stays after the scene, in milliseconds. */
export const END_CARD_MS = 2500;
/** Height of the caption under the picture, CSS pixels. */
const CAPTION_PX = 88;

/** What the recorder may call on the page: set the point in time, read whether the run is over. */
export interface SceneRecorderApi {
  seek(timeMs: number): { done: boolean; settling: boolean };
  totalMs: number;
}

/** A trade from the address, or the default for anything else. */
export function tradeFrom(value: string | null): SceneTrade {
  return SCENE_TRADES.find(trade => trade === value) ?? DEFAULT_TRADE;
}

/** A format from the address, or the default for anything else. */
export function formatFrom(value: string | null): SceneFormat {
  return (Object.keys(SCENE_FORMATS) as SceneFormat[]).find(format => format === value) ?? DEFAULT_FORMAT;
}

/**
 * The recording stand of the videos (route /szene, /sahne; only while features.scene is on).
 * No header, footer or help, closed to search engines, not in the sitemap. The scene runs by
 * itself on a fixed plan and marks its end with data-scene-done on the stand. With `?manual=1` the
 * recorder drives it frame by frame (window.__sceneRecorder): nothing runs on a timer, so two
 * recordings have the same number of frames.
 */
@Component({
  selector: 'app-scene-page',
  imports: [SceneStage],
  templateUrl: './scene-page.html',
  styleUrl: './scene-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ScenePage {
  private readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);
  private readonly doc = inject(DOCUMENT);
  private readonly app = inject(ApplicationRef);
  private readonly query = inject(ActivatedRoute).snapshot.queryParamMap;

  readonly trade = tradeFrom(this.query.get('trade'));
  readonly format = formatFrom(this.query.get('format'));
  readonly manual = this.query.get('manual') === '1';
  readonly mode: SceneMode = this.manual ? 'manual' : 'capture';
  readonly size = SCENE_FORMATS[this.format];
  readonly sceneHeight = this.size.height - CAPTION_PX;

  readonly text = computed(() => (this.lang.current() === 'tr' ? sceneTr : sceneDe));
  readonly step = signal<SceneStepNumber>(1);
  readonly ended = signal(false);
  readonly done = signal(false);
  readonly caption = computed(() => this.text().steps[this.step() - 1]);

  private readonly stage = viewChild(SceneStage);

  constructor() {
    effect(() => {
      this.seo.update({ title: 'Softlyx', description: 'Softlyx', lang: this.lang.current(), paths: urlPathsFor(SCENE_PAGE_KEY), noindex: true });
    });
    if (this.manual) this.exposeRecorder();
    inject(DestroyRef).onDestroy(() => this.hideRecorder());
  }

  /** The run is over: the last step has been held for its whole time. */
  finish(): void {
    this.done.set(true);
    this.ended.set(true);
  }

  private exposeRecorder(): void {
    const api: SceneRecorderApi = { totalMs: totalDurationMs() + END_CARD_MS, seek: ms => this.seek(ms) };
    (this.doc.defaultView as unknown as Record<string, unknown>)['__sceneRecorder'] = api;
  }

  private hideRecorder(): void {
    delete (this.doc.defaultView as unknown as Record<string, unknown> | null)?.['__sceneRecorder'];
  }

  /**
   * Shows the scene as it is at `timeMs`: the step of the plan, then every running animation
   * and transition set to its place inside that step and held. `settling` says that something
   * still moves, so the recorder knows a frame is not the same as the one before.
   */
  private seek(timeMs: number): { done: boolean; settling: boolean } {
    const { step, offsetMs } = stepAt(timeMs);
    const finished = timeMs >= totalDurationMs();
    this.step.set(step);
    this.stage()?.showStep(step);
    this.ended.set(timeMs >= totalDurationMs() + 600);
    this.app.tick();
    // Force a style pass so the transitions of a new step exist before they are read.
    void this.doc.body.offsetWidth;
    const settling = this.holdAnimations(offsetMs);
    if (finished && step === LAST_STEP) this.done.set(timeMs >= totalDurationMs() + END_CARD_MS);
    return { done: this.done(), settling };
  }

  /** Every running animation and transition is paused at `offsetMs`; true while one has not reached its end. */
  private holdAnimations(offsetMs: number): boolean {
    // A browser without the Web Animations API has nothing to set; the step alone is then shown.
    const animations = typeof this.doc.getAnimations === 'function' ? this.doc.getAnimations() : [];
    let settling = false;
    for (const animation of animations) {
      animation.pause();
      const end = animation.effect?.getComputedTiming().endTime;
      const total = typeof end === 'number' ? end : Infinity;
      animation.currentTime = Math.min(offsetMs, total);
      if (offsetMs < total) settling = true;
    }
    return settling;
  }
}
