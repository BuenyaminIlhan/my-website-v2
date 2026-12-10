import {
  DestroyRef,
  Injectable,
  InjectionToken,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { CheckRunInput, parseCheckInput } from './check-input';
import {
  CHECK_STEPS,
  CHECK_TIMELINE,
  CheckCueId,
  CheckStepId,
  FINAL_CUE,
} from './check-timeline';

export type CheckPhase = 'idle' | 'running' | 'done';

/** One flag per cue: `true` once the run has reached it. Bind classes to it in templates. */
export type CheckCueState = Readonly<Record<CheckCueId, boolean>>;

/**
 * Answers whether the visitor prefers reduced motion. Called each time a run starts,
 * never at construction; always `false` on the server. Override it in tests.
 */
export const CHECK_REDUCED_MOTION = new InjectionToken<() => boolean>('CHECK_REDUCED_MOTION', {
  providedIn: 'root',
  factory: () => {
    const isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    const document = inject(DOCUMENT);
    return () => {
      const view = isBrowser ? document.defaultView : null;
      if (typeof view?.matchMedia !== 'function') return false;
      return view.matchMedia('(prefers-reduced-motion: reduce)').matches;
    };
  },
});

function cueState(reached: boolean): CheckCueState {
  return Object.fromEntries(CHECK_TIMELINE.map(cue => [cue.id, reached])) as Record<CheckCueId, boolean>;
}

const NONE_REACHED = cueState(false);
const ALL_REACHED = cueState(true);

/** The step of the latest reached cue, or null before the first one. */
function currentStep(cues: CheckCueState): CheckStepId | null {
  let step: CheckStepId | null = null;
  for (const cue of CHECK_TIMELINE) {
    if (cues[cue.id]) step = cue.step;
  }
  return step;
}

/**
 * The console's state machine, without rendering: idle, running through four steps,
 * done. Provide it at component level (`providers: [CheckFlow]`) so every console
 * gets its own; it cancels everything pending when that component is destroyed.
 */
@Injectable()
export class CheckFlow {
  private readonly prefersReducedMotion = inject(CHECK_REDUCED_MOTION);
  private readonly phaseState = signal<CheckPhase>('idle');
  private readonly inputState = signal<CheckRunInput | null>(null);
  private readonly cueStates = signal<CheckCueState>(NONE_REACHED);
  private timers: ReturnType<typeof setTimeout>[] = [];
  private destroyed = false;

  /** The four steps in order. */
  readonly steps: readonly CheckStepId[] = CHECK_STEPS;
  readonly phase = this.phaseState.asReadonly();
  /** The parsed input of the current or last run; null while idle. */
  readonly input = this.inputState.asReadonly();
  readonly cues = this.cueStates.asReadonly();
  /** The current step while running; null before the first step begins and outside a run. */
  readonly step = computed<CheckStepId | null>(() =>
    this.phase() === 'running' ? currentStep(this.cues()) : null,
  );
  /** Zero-based index of `step` in `steps`, for a line like "step 2 of 4". */
  readonly stepIndex = computed<number | null>(() => {
    const step = this.step();
    return step === null ? null : this.steps.indexOf(step);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.cancel();
    });
  }

  /**
   * Starts a run with the raw field value. Returns false and changes nothing while a
   * run is going, after destroy, or when the input is invalid (see parseCheckInput).
   */
  start(rawInput: string): boolean {
    if (this.destroyed || this.phaseState() === 'running') return false;
    const input = parseCheckInput(rawInput);
    if (input.kind === 'invalid') return false;
    this.cancel();
    this.inputState.set(input);
    if (this.prefersReducedMotion()) {
      this.finish();
      return true;
    }
    this.cueStates.set(NONE_REACHED);
    this.phaseState.set('running');
    this.driveFromTimeline();
    return true;
  }

  /** Jumps straight to done with every cue reached. Only acts while running. */
  skip(): void {
    if (this.phaseState() === 'running') this.finish();
  }

  /** Back to idle with nothing reached, from any phase. */
  reset(): void {
    this.cancel();
    this.cueStates.set(NONE_REACHED);
    this.inputState.set(null);
    this.phaseState.set('idle');
  }

  /*
   * Seam between "what drives the cues" and "the states". Today the only driver is
   * the fixed example timeline. A later release that measures real sites replaces
   * this method with one that calls reach() as results arrive (and cancel() still
   * stops it); phases, cues and the visual parts bound to them stay unchanged.
   */
  private driveFromTimeline(): void {
    this.timers = CHECK_TIMELINE.map(cue => setTimeout(() => this.reach(cue.id), cue.at));
  }

  private reach(id: CheckCueId): void {
    if (id === FINAL_CUE) {
      this.finish();
      return;
    }
    this.cueStates.update(cues => ({ ...cues, [id]: true }));
  }

  private finish(): void {
    this.cancel();
    this.cueStates.set(ALL_REACHED);
    this.phaseState.set('done');
  }

  private cancel(): void {
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers = [];
  }
}
