import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { LangService } from '../services/lang.service';
import { REDUCED_MOTION } from '../motion/reduced-motion';
import { onMotionSwitch } from '../motion/motion-pause';
import { INTAKE_SCENES, INTAKE_TEXT, summaryOf } from './intake-content';
import type { FlowId, TradeId } from './intake-flow';
import { IntakeRun } from './intake-run';
import { IntakeChoices } from './intake-choices/intake-choices';
import { IntakePaper, type LetterheadTone } from './intake-paper/intake-paper';
import { IntakeChat } from './intake-chat/intake-chat';
import { IntakeVoice } from './intake-voice/intake-voice';
import { IntakeRecord } from './intake-record/intake-record';

/** Each kind of business gets its supplier's letterhead in its own colour. */
const TONES: Readonly<Record<TradeId, LetterheadTone>> = { handwerk: 'blue', kurier: 'rust', handel: 'green', buero: 'violet' };

/** Share of the frame that must be in view before the first flow plays. */
const IN_VIEW = 0.25;

/**
 * The demo "Eingang wird Vorgang" in the hero of the home page: for one of four kinds
 * of business, an invoice, an enquiry or a voice note comes in, the AI reads it, a
 * record fills, one thing is marked for checking, and a person approves.
 *
 * The page arrives with the first flow finished (prerendered), so it is complete
 * without script. In the browser the first flow plays once when the frame comes into
 * view; every choice plays its flow anew. Nothing plays while the tab is hidden, the
 * frame is out of view or motion is reduced or paused: the flow then stands finished.
 *
 * The choices are toggle buttons (see IntakeChoices). The picture
 * is one image for assistive tech; its text alternative points to "Als Text lesen", which
 * tells the same flow as text. Only a finished flow the visitor started is announced.
 */
@Component({
  selector: 'app-intake-demo',
  imports: [IntakeChoices, IntakePaper, IntakeChat, IntakeVoice, IntakeRecord],
  templateUrl: './intake-demo.html',
  styleUrl: './intake-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IntakeDemo {
  private readonly lang = inject(LangService);
  private readonly reduced = inject(REDUCED_MOTION);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly doc = inject(DOCUMENT);

  readonly run = new IntakeRun(() => !this.reduced());

  readonly language = computed(() => this.lang.current());
  readonly text = computed(() => INTAKE_TEXT[this.language()]);
  readonly scenes = computed(() => INTAKE_SCENES[this.language()][this.run.trade()]);
  readonly tone = computed(() => TONES[this.run.trade()]);
  readonly summary = computed(() => summaryOf(this.language(), this.run.trade(), this.run.flow()));
  readonly picture = computed(() =>
    this.text().picture(this.text().flows[this.run.flow()], this.text().trades[this.run.trade()].label),
  );

  /** Status under the picture while it plays: kind of business, flow and phase. */
  readonly status = computed(() => {
    const text = this.text();
    const head = `${text.trades[this.run.trade()].short}, ${text.flows[this.run.flow()]}`;
    if (this.run.done()) return `${head}: ${text.status.done}`;
    const phase = this.run.phase();
    return `${head}: ${phase < 0 ? text.status.starting : text.steps[phase]}`;
  });

  /** What the live region says: only a finished flow the visitor started, never each step. */
  private readonly asked = signal(false);
  readonly announcement = computed(() => (this.asked() && this.run.done() ? this.status() : ''));

  private played = false;
  private inView = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    destroyRef.onDestroy(() => this.run.destroy());
    // Pausing motion in the footer while a flow plays shows it finished.
    onMotionSwitch((paused) => {
      if (paused && this.run.running()) this.run.finish();
    });
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    afterNextRender(() => this.watch(destroyRef));
  }

  select(trade: TradeId): void {
    this.byVisitor();
    this.run.select(trade);
  }

  choose(flow: FlowId): void {
    this.byVisitor();
    this.run.choose(flow);
  }

  replay(): void {
    this.byVisitor();
    this.run.play();
  }

  /** From the visitor's first choice on, the first flow no longer plays by itself. */
  private byVisitor(): void {
    this.asked.set(true);
    this.played = true;
  }

  /** Plays the first flow once the frame is in view on a visible page; stops a flow nobody can see. */
  private watch(destroyRef: DestroyRef): void {
    const onVisibility = (): void => this.react();
    this.doc.addEventListener('visibilitychange', onVisibility);
    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              this.inView = entries.some((e) => e.isIntersecting && e.intersectionRatio >= IN_VIEW);
              this.react();
            },
            { threshold: [0, IN_VIEW] },
          )
        : null;
    observer?.observe(this.host.nativeElement);
    destroyRef.onDestroy(() => {
      observer?.disconnect();
      this.doc.removeEventListener('visibilitychange', onVisibility);
    });
  }

  private react(): void {
    const seen = this.inView && this.doc.visibilityState !== 'hidden';
    if (!seen) {
      if (this.run.running()) this.run.finish();
      return;
    }
    if (this.played) return;
    this.played = true;
    this.run.play();
  }
}
