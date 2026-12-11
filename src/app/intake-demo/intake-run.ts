import { computed, signal } from '@angular/core';
import { FIRST_FLOW, FIRST_TRADE, FLOW_TIMING, type FlowId, type TradeId, isReading, lastStep, phaseOf } from './intake-flow';

/**
 * The state of the demo, apart from any markup: which kind of business and which flow
 * are chosen, which step the flow has reached and whether it plays.
 *
 * It starts finished (the last step of the first flow), which is what the prerendered
 * page shows. play() runs the chosen flow from the start, one timer at a time; every
 * choice starts its flow anew. When motion is not allowed at the moment of a start,
 * the flow stands finished at once. destroy() leaves no timer behind.
 */
export class IntakeRun {
  private readonly tradeState = signal<TradeId>(FIRST_TRADE);
  private readonly flowState = signal<FlowId>(FIRST_FLOW);
  private readonly stepState = signal(lastStep(FIRST_FLOW));
  private readonly runningState = signal(false);
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly trade = this.tradeState.asReadonly();
  readonly flow = this.flowState.asReadonly();
  /** -1 before the first step, then 0 up to the last step of the flow. */
  readonly step = this.stepState.asReadonly();
  readonly running = this.runningState.asReadonly();
  readonly done = computed(() => this.step() >= lastStep(this.flow()));
  /** 0 to 3 (received, the AI reads, in the system, approval); -1 before the start. */
  readonly phase = computed(() => phaseOf(this.flow(), this.step()));
  /** True while the AI reads the incoming item in a playing flow. */
  readonly reading = computed(() => this.running() && isReading(this.flow(), this.step()));

  /** `mayMove` is asked at every start: may the flow play now, or must it stand finished? */
  constructor(private readonly mayMove: () => boolean) {}

  /** Shows the flows for another kind of business and plays the chosen one anew. */
  select(trade: TradeId): void {
    this.tradeState.set(trade);
    this.play();
  }

  /** Shows another flow and plays it from the start. */
  choose(flow: FlowId): void {
    this.flowState.set(flow);
    this.play();
  }

  /** Plays the chosen flow from the start, or shows it finished when motion is not allowed. */
  play(): void {
    this.cancel();
    if (!this.mayMove()) {
      this.finish();
      return;
    }
    this.stepState.set(-1);
    this.runningState.set(true);
    this.schedule(0);
  }

  /** Ends a playing flow: everything stands there. */
  finish(): void {
    this.cancel();
    this.stepState.set(lastStep(this.flow()));
    this.runningState.set(false);
  }

  destroy(): void {
    this.cancel();
  }

  private schedule(step: number): void {
    const delays = FLOW_TIMING[this.flow()].delays;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.stepState.set(step);
      if (step < delays.length - 1) this.schedule(step + 1);
      else this.runningState.set(false);
    }, delays[step]);
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}
