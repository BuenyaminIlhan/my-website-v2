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
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { CHECK_REDUCED_MOTION, CheckFlow, CheckPhase } from './check-flow';
import { parseCheckInput } from './check-input';
import { CheckResult } from './check-result/check-result';
import { CheckStage } from './check-stage/check-stage';
import { sectionText } from '../i18n/sections/section-text';
import { checkDe } from '../i18n/sections/check.de';
import { checkEn } from '../i18n/sections/check.en';
import { checkTr } from '../i18n/sections/check.tr';

/** How long the frame takes to grow into its new size, per phase it grows into (prototype values). */
const MORPH_MS: Readonly<Record<CheckPhase, number>> = { idle: 900, running: 900, done: 1000 };
const MORPH_EASING = 'cubic-bezier(.2, .8, .2, 1)';

/**
 * After a change of view the visitor caused, the console is scrolled into view,
 * unless its top already sits between the fixed header (this many pixels) and 35 %
 * of the window height.
 */
const REVEAL_TOP = 70;
const REVEAL_BOTTOM_SHARE = 0.35;

/** Element ids must be unique when a page ever shows two consoles. */
let nextId = 0;

interface Layout {
  frame: DOMRect;
  top: number;
  bottom: number;
  viewHeight: number;
}

/**
 * The frame of the check console: head with status and skip, the idle view with
 * the form, the step rail while running, the result heading with its example badge,
 * and the note with the restart button. It renders from CheckFlow's signals only;
 * the flow owns every timer of the run.
 *
 * Slots for later parts: `[data-slot="stage"]` while running, `[data-slot="result"]`
 * when done. Components placed there can inject the same CheckFlow.
 */
@Component({
  selector: 'app-site-check',
  templateUrl: './site-check.html',
  styleUrl: './site-check.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CheckStage, CheckResult],
  providers: [CheckFlow],
  // Every selector in the stylesheet starts with a class of the "check" block, so
  // the styles cannot leak. Without the per-selector scoping attribute the frame
  // stays under the 6 kB stylesheet budget, and @keyframes keep their names.
  encapsulation: ViewEncapsulation.None,
})
export class SiteCheck {
  protected readonly flow = inject(CheckFlow);
  private readonly prefersReducedMotion = inject(CHECK_REDUCED_MOTION);
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly texts = sectionText({ de: checkDe, en: checkEn, tr: checkTr });
  protected readonly text = computed(() => this.texts().frame);

  /**
   * Emits true when a run starts and false on restart: the console then wants the
   * full width of its container. The host page decides what that means for its grid.
   */
  readonly stagedChange = output<boolean>();

  private readonly uid = nextId++;
  protected readonly ids = {
    field: `check-field-${this.uid}`,
    hint: `check-hint-${this.uid}`,
    error: `check-error-${this.uid}`,
  };

  /** The field's value, kept across runs so a restart shows what the visitor typed. */
  protected readonly value = signal('');
  protected readonly invalid = signal(false);
  /** Counts invalid submits, so a repeated one renders (and announces) its message anew. */
  protected readonly invalidCount = signal(0);
  /** False until the first change of view: the entrance animation belongs to page load only. */
  protected readonly changed = signal(false);

  protected readonly describedBy = computed(() =>
    this.invalid() ? `${this.ids.error} ${this.ids.hint}` : this.ids.hint,
  );

  /** The status line. It changes per step and at the end, never per cue. */
  protected readonly status = computed(() => {
    const t = this.text();
    const phase = this.flow.phase();
    switch (phase) {
      case 'idle':
        return t.status.idle;
      case 'done':
        return t.status.done;
      case 'running': {
        const index = this.flow.stepIndex();
        if (index === null) return t.status.starting;
        return t.status.step(index + 1, this.flow.steps.length, t.steps[this.flow.steps[index]]);
      }
    }
  });

  private readonly root = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly frame = viewChild.required<ElementRef<HTMLElement>>('frame');
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('field');
  private readonly skipButton = viewChild<ElementRef<HTMLButtonElement>>('skipButton');
  private readonly resultHeading = viewChild<ElementRef<HTMLElement>>('resultHeading');

  /** The phase the DOM currently shows; undefined before the first render. */
  private shownPhase: CheckPhase | undefined;
  private morphing: Animation | null = null;
  /**
   * True from a visitor's start, skip or restart until the change of view it causes.
   * Only such a change may scroll; a run that ends by itself never pulls the page.
   */
  private visitorActed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stopMorph());
    // A component effect runs before this component's template is checked, so the
    // DOM still shows the old view here: the moment to measure the frame's old size.
    effect(() => {
      const phase = this.flow.phase();
      untracked(() => this.onPhase(phase));
    });
  }

  /** Two digits, as on the prototype's rail: 01 to 04. */
  protected stepNumber(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  /** A step counts as finished once a later one began; the last one at its "ready" cue. */
  protected isStepDone(index: number): boolean {
    const current = this.flow.stepIndex();
    if (current === null) return false;
    return index < current || (index === current && this.flow.cues().ready);
  }

  protected onInput(event: Event): void {
    this.value.set((event.target as HTMLInputElement).value);
    this.invalid.set(false);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.begin();
  }

  /** Enter starts directly; the form's own implicit submit is not relied on. */
  protected onEnter(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    this.begin();
  }

  protected skip(): void {
    this.visitorActed = this.flow.phase() === 'running';
    this.flow.skip();
  }

  protected restart(): void {
    this.visitorActed = this.flow.phase() !== 'idle';
    this.flow.reset();
  }

  private begin(): void {
    const raw = this.field()?.nativeElement.value ?? this.value();
    this.value.set(raw);
    if (this.flow.start(raw)) {
      this.visitorActed = true;
      this.invalid.set(false);
      return;
    }
    if (parseCheckInput(raw).kind !== 'invalid') return;
    this.invalid.set(true);
    this.invalidCount.update(count => count + 1);
    this.field()?.nativeElement.focus();
  }

  private onPhase(phase: CheckPhase): void {
    const previous = this.shownPhase;
    const byVisitor = this.visitorActed;
    this.shownPhase = phase;
    this.visitorActed = false;
    if (previous === undefined || previous === phase) return;
    this.changed.set(true);
    if ((previous === 'idle') !== (phase === 'idle')) this.stagedChange.emit(phase !== 'idle');
    if (!this.isBrowser) return;

    const keepsFocus = this.focusIsOurs();
    // The old box as it stands on screen, even halfway through a morph; then that
    // morph stops, so the new box is measured without its transform.
    const before = this.measure();
    this.stopMorph();
    afterNextRender(
      {
        earlyRead: () => this.measure(),
        write: after => {
          this.morph(before.frame, after.frame, phase);
          if (keepsFocus) this.settle(phase, after, byVisitor);
        },
      },
      { injector: this.injector },
    );
  }

  /**
   * Whether moving focus is ours to do: focus sits in the console, or it was lost
   * because the focused control left with the old view. A visitor who went on
   * elsewhere on the page keeps their place.
   */
  private focusIsOurs(): boolean {
    const active = this.document.activeElement;
    return !active || active === this.document.body || this.root().nativeElement.contains(active);
  }

  private measure(): Layout {
    const root = this.root().nativeElement.getBoundingClientRect();
    return {
      frame: this.frame().nativeElement.getBoundingClientRect(),
      top: root.top,
      bottom: root.bottom,
      viewHeight: this.document.defaultView?.innerHeight ?? 0,
    };
  }

  /** Grows the frame from its old box into the new one (measured once each, then one animation). */
  private morph(before: DOMRect, after: DOMRect, phase: CheckPhase): void {
    this.stopMorph();
    const frame = this.frame().nativeElement;
    if (!after.width || !after.height || typeof frame.animate !== 'function') return;
    if (this.prefersReducedMotion()) return;
    const from =
      `translate(${before.left - after.left}px, ${before.top - after.top}px) ` +
      `scale(${before.width / after.width}, ${before.height / after.height})`;
    this.morphing = frame.animate([{ transform: from }, { transform: 'none' }], {
      duration: MORPH_MS[phase],
      easing: MORPH_EASING,
    });
  }

  private stopMorph(): void {
    this.morphing?.cancel();
    this.morphing = null;
  }

  /**
   * Focus to the control that leads the new view. After a visitor's action the
   * console is also brought into view. A run that ends by itself never scrolls and
   * only moves the focus while the console is at least partly on screen, so a
   * visitor who read on further down keeps their place.
   */
  private settle(phase: CheckPhase, layout: Layout, byVisitor: boolean): void {
    const onScreen = layout.bottom > 0 && layout.top < layout.viewHeight;
    if (!byVisitor && !onScreen) return;
    this.focusTarget(phase)?.focus({ preventScroll: true });
    if (byVisitor) this.reveal(layout);
  }

  private reveal(layout: Layout): void {
    const root = this.root().nativeElement;
    const inView = layout.top >= REVEAL_TOP && layout.top <= layout.viewHeight * REVEAL_BOTTOM_SHARE;
    if (inView || typeof root.scrollIntoView !== 'function') return;
    root.scrollIntoView({ block: 'start', behavior: this.prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  private focusTarget(phase: CheckPhase): HTMLElement | undefined {
    switch (phase) {
      case 'idle':
        return this.field()?.nativeElement;
      case 'running':
        return this.skipButton()?.nativeElement;
      case 'done':
        return this.resultHeading()?.nativeElement;
    }
  }
}
