/**
 * The fixed parts of the demo "Eingang wird Vorgang": the four kinds of business, the
 * three flows and how each flow is timed. Plain data, no Angular: the state logic
 * (intake-run.ts), the pictures and the specs read it.
 */

/** The kinds of business the demo can be shown for. */
export type TradeId = 'handwerk' | 'kurier' | 'handel' | 'buero';
/** The three flows: an invoice by mail, an enquiry in the website chat, a voice note. */
export type FlowId = 'invoice' | 'request' | 'note';

export const TRADE_IDS: readonly TradeId[] = ['handwerk', 'kurier', 'handel', 'buero'];
export const FLOW_IDS: readonly FlowId[] = ['invoice', 'request', 'note'];

/** What the page shows before any script runs: the finished first flow. */
export const FIRST_TRADE: TradeId = 'handwerk';
export const FIRST_FLOW: FlowId = 'invoice';

/**
 * How one flow plays. A flow is a row of numbered steps from 0 to `delays.length - 1`;
 * each part of a picture appears from its own step on.
 * - delays: the pause before each step, in ms.
 * - reading: the steps while the AI reads, [first, end).
 * - phases: the first step of each of the four phases (received, the AI reads, in the
 *   system, approval).
 */
export interface FlowTiming {
  readonly delays: readonly number[];
  readonly reading: readonly [number, number];
  readonly phases: readonly [number, number, number, number];
}

/*
 * The steps of each flow, as the pictures use them:
 * invoice  0 the mail, 1 the record, 2 to 7 one field each (read on the paper and
 *          filled in the record), 8 the mark, 9 the approval.
 * request  0 the first message, 1 to 3 the chat, 4 the record, 5 to 9 one row each,
 *          10 the approval.
 * note     0 the voice note, 2 and 3 the transcript, 4 the record, 5 to 8 one
 *          position each, 9 the mark and the remark, 10 the approval.
 */
export const FLOW_TIMING: Readonly<Record<FlowId, FlowTiming>> = {
  invoice: { delays: [300, 900, 700, 650, 650, 700, 700, 650, 700, 900], reading: [1, 8], phases: [0, 1, 2, 9] },
  request: { delays: [300, 1200, 1400, 1300, 900, 500, 500, 500, 500, 500, 900], reading: [1, 4], phases: [0, 1, 4, 10] },
  note: { delays: [300, 800, 1200, 1300, 900, 600, 600, 600, 600, 700, 900], reading: [1, 4], phases: [0, 1, 4, 10] },
};

/** The last step of a flow: from here on everything stands there. */
export function lastStep(flow: FlowId): number {
  return FLOW_TIMING[flow].delays.length - 1;
}

/** The phase (0 to 3) a step belongs to; -1 before the first step. */
export function phaseOf(flow: FlowId, step: number): number {
  return FLOW_TIMING[flow].phases.filter((first) => first <= step).length - 1;
}

/** How long the AI reads, in ms: from reaching the first reading step to the step after the last. */
export function readingMs(flow: FlowId): number {
  const { delays, reading } = FLOW_TIMING[flow];
  return delays.slice(reading[0] + 1, reading[1] + 1).reduce((sum, ms) => sum + ms, 0);
}

/** Whether the AI is reading at this step. */
export function isReading(flow: FlowId, step: number): boolean {
  const [first, end] = FLOW_TIMING[flow].reading;
  return step >= first && step < end;
}
