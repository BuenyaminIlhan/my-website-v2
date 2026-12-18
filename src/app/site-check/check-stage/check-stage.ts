import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  ViewEncapsulation,
  afterNextRender,
  computed,
  effect,
  inject,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CHECK_REDUCED_MOTION, CheckCueState, CheckFlow } from '../check-flow';
import { CHECK_TIMELINE, CheckCueId } from '../check-timeline';
import { EXAMPLE_SITE } from '../check-input';
import { CHECK_EXAMPLE_SCORES, CheckScoreId } from '../check-example';
import { CheckWireframe } from '../check-wireframe/check-wireframe';
import { RingGauge } from '../../shared/ring-gauge/ring-gauge';
import { sectionText } from '../../i18n/sections/section-text';
import { checkDe } from '../../i18n/sections/check.de';
import { CheckStageText, checkEn } from '../../i18n/sections/check.en';
import { checkTr } from '../../i18n/sections/check.tr';

type LogKey = keyof CheckStageText['log'];
type LogKind = 'cmd' | 'out' | 'ok';

/** Which cue writes which log line. Every other cue moves a visual part only. */
export const STAGE_LOG: readonly { readonly cue: CheckCueId; readonly key: LogKey; readonly kind: LogKind }[] = [
  { cue: 'read-start', key: 'read', kind: 'cmd' },
  { cue: 'pages-read-line', key: 'pages', kind: 'out' },
  { cue: 'services-line', key: 'services', kind: 'out' },
  { cue: 'area-line', key: 'area', kind: 'out' },
  { cue: 'measure-start', key: 'measure', kind: 'cmd' },
  { cue: 'values-line', key: 'values', kind: 'out' },
  { cue: 'findings-start', key: 'findings', kind: 'cmd' },
  { cue: 'found-line', key: 'found', kind: 'out' },
  { cue: 'assistant-start', key: 'assistant', kind: 'cmd' },
  { cue: 'ready', key: 'ready', kind: 'ok' },
];

/** The four places in the sketch, in the order they light up. */
export const SPOT_CUES = ['highlight-1', 'highlight-2', 'highlight-3', 'highlight-4'] as const satisfies readonly CheckCueId[];
/** One per entry of CHECK_EXAMPLE_SCORES. */
export const GAUGE_CUES = ['gauge-1', 'gauge-2', 'gauge-3'] as const satisfies readonly CheckCueId[];
export const FINDING_CUES = ['finding-1', 'finding-2', 'finding-3', 'finding-4'] as const satisfies readonly CheckCueId[];
/** The place each keyword of the profile travels from: three services, then three towns. */
export const CHIP_SPOTS: readonly number[] = [0, 1, 2, 3, 3, 3];

/** A log line typed in more than this many characters gets the slower typing. */
const SHORT_LINE = 20;
const FLIGHT_MS = 950;
const FLIGHT_STAGGER_MS = 90;
const FLIGHT_EASING = 'cubic-bezier(.2, .8, .2, 1)';

const ALL_REACHED = Object.fromEntries(CHECK_TIMELINE.map(cue => [cue.id, true])) as Record<CheckCueId, boolean>;
const SCORES = Object.fromEntries(CHECK_EXAMPLE_SCORES.map(score => [score.id, score.value])) as Record<
  CheckScoreId,
  number
>;

interface Flight {
  readonly chip: HTMLElement;
  readonly dx: number;
  readonly dy: number;
  readonly delay: number;
}

/**
 * The stage of the check console while the example runs: the page sketch with its
 * beam and lit places, keywords travelling into the profile, a typing log, three
 * gauges, four finding tags and a progress bar. It renders from CheckFlow's cues
 * (the same instance as the frame) and starts no timers of its own: each cue turns
 * a class on and CSS does the motion.
 *
 * Two parts need script. The sketch's shapes draw with a delay each
 * (CheckWireframe). The keywords fly from their place in the sketch to the panel:
 * when a place lights up, its keywords and the place are measured once, then
 * animated with element.animate (a FLIP; nothing is measured per frame or on resize).
 *
 * Everything is a picture of the example: the stage is hidden from assistive tech,
 * and the frame's status line announces the steps. With reduced motion it shows its
 * final state at once, without animations.
 */
@Component({
  selector: 'app-check-stage',
  templateUrl: './check-stage.html',
  styleUrl: './check-stage.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckWireframe, RingGauge],
  // Every selector starts with the "check-stage" block, as in the console's frame;
  // the stylesheet stays small and its keyframes keep their sx-check-stage- names.
  encapsulation: ViewEncapsulation.None,
})
export class CheckStage {
  private readonly flow = inject(CheckFlow);
  private readonly prefersReducedMotion = inject(CHECK_REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly injector = inject(Injector);
  /** Read once: the stage is built when a run starts. */
  private readonly reduced = this.prefersReducedMotion();

  private readonly texts = sectionText({ de: checkDe, en: checkEn, tr: checkTr });
  protected readonly text = computed(() => this.texts().stage);

  /** The sketch always shows the example address, never what the visitor typed. */
  protected readonly site = EXAMPLE_SITE;
  protected readonly findingCues = FINDING_CUES;

  protected readonly cues = computed<CheckCueState>(() => (this.reduced ? ALL_REACHED : this.flow.cues()));
  protected readonly spots = computed(() => SPOT_CUES.map(cue => this.cues()[cue]));

  protected readonly gauges = computed(() =>
    CHECK_EXAMPLE_SCORES.map((score, i) => ({
      id: score.id,
      value: score.value,
      label: this.text().gauges[score.id],
      active: this.cues()[GAUGE_CUES[i]],
    })),
  );

  protected readonly lines = computed(() => {
    const log = this.text().log;
    const cues = this.cues();
    return STAGE_LOG.filter(entry => cues[entry.cue]).map(entry => {
      const text = lineText(log, entry.key);
      return { cue: entry.cue, kind: entry.kind, text, long: text.length > SHORT_LINE };
    });
  });

  private readonly wireframe = viewChild.required(CheckWireframe);
  private readonly chips = viewChildren<ElementRef<HTMLElement>>('chip');

  private flights: Animation[] = [];
  private seenSpots: readonly boolean[] | undefined;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.flights.forEach(animation => animation.cancel());
      this.flights = [];
    });
    effect(() => {
      const spots = this.spots();
      untracked(() => this.onSpots(spots));
    });
  }

  protected chipOn(index: number): boolean {
    return this.spots()[CHIP_SPOTS[index]] ?? false;
  }

  /** A place that lights up after the first render sends its keywords flying. */
  private onSpots(spots: readonly boolean[]): void {
    const before = this.seenSpots;
    this.seenSpots = spots;
    if (!before || !this.isBrowser) return;
    const fresh = spots.flatMap((on, i) => (on && !before[i] ? [i] : []));
    if (!fresh.length) return;
    afterNextRender(
      { earlyRead: () => this.measure(fresh), write: flights => this.fly(flights) },
      { injector: this.injector },
    );
  }

  /** One read pass: the lit places and their keywords, where they stand now. */
  private measure(spots: readonly number[]): Flight[] {
    // Not dead: reached when the system setting turns to reduced motion during a run.
    if (this.destroyed || this.prefersReducedMotion()) return [];
    const chips = this.chips().map(ref => ref.nativeElement);
    return spots.flatMap(spot => {
      const from = this.wireframe().spotRect(spot);
      const group = chips.filter((_, i) => CHIP_SPOTS[i] === spot);
      if (!from) return [];
      return group.map((chip, k) => {
        const to = chip.getBoundingClientRect();
        const x = from.left + (from.width * (k + 1)) / (group.length + 1);
        const y = from.top + from.height / 2;
        return {
          chip,
          dx: x - (to.left + to.width / 2),
          dy: y - (to.top + to.height / 2),
          delay: k * FLIGHT_STAGGER_MS,
        };
      });
    });
  }

  /** Then only writes: each keyword starts small at its place and lands in the panel. */
  private fly(flights: readonly Flight[]): void {
    if (this.destroyed) return;
    for (const { chip, dx, dy, delay } of flights) {
      if (typeof chip.animate !== 'function') return;
      const from = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(.55)`;
      this.flights.push(
        chip.animate([{ transform: from, opacity: 0 }, { transform: 'none', opacity: 1 }], {
          duration: FLIGHT_MS,
          delay,
          easing: FLIGHT_EASING,
          fill: 'backwards',
        }),
      );
    }
  }
}

function lineText(log: CheckStageText['log'], key: LogKey): string {
  if (key === 'read') return log.read(EXAMPLE_SITE);
  if (key === 'values') return log.values(SCORES);
  return log[key];
}
