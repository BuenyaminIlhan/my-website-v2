/**
 * The fixed example run of the console as plain data: which moment (cue) happens
 * when, and to which of the four steps it belongs. Times are milliseconds from the
 * call to `CheckFlow.start()`, taken from docs/entwurf/bauteile.md section 7 and the
 * approved prototype. Texts, scores and findings of the example live elsewhere.
 */

export const CHECK_STEPS = ['read', 'measure', 'findings', 'assistant'] as const;

export type CheckStepId = (typeof CHECK_STEPS)[number];

interface CueSpec {
  readonly id: string;
  readonly at: number;
  readonly step: CheckStepId;
}

/** Sorted by time. The first cue of each step is the moment that step begins. */
export const CHECK_TIMELINE = [
  // Step 1: the command line appears and the wireframe starts drawing.
  { id: 'read-start', at: 520, step: 'read' },
  // A light beam sweeps the wireframe for 1.7 seconds.
  { id: 'scan-beam', at: 1770, step: 'read' },
  { id: 'pages-read-line', at: 2020, step: 'read' },
  { id: 'services-line', at: 2870, step: 'read' },
  // Highlights 1 to 3 (the three service boxes) each send their chips to the profile.
  { id: 'highlight-1', at: 2920, step: 'read' },
  { id: 'highlight-2', at: 3030, step: 'read' },
  { id: 'highlight-3', at: 3140, step: 'read' },
  // The service area line; the wireframe counts as scanned from here.
  { id: 'area-line', at: 3470, step: 'read' },
  // Highlight 4 (the service area strip) and its chips.
  { id: 'highlight-4', at: 3650, step: 'read' },
  // Step 2: command line, the scene switches to measuring.
  { id: 'measure-start', at: 3970, step: 'measure' },
  // Each gauge fills and counts up for 1.7 seconds; its verdict word shows 1.5 seconds in.
  { id: 'gauge-1', at: 4320, step: 'measure' },
  { id: 'gauge-2', at: 4520, step: 'measure' },
  { id: 'gauge-3', at: 4720, step: 'measure' },
  { id: 'gauge-verdict-1', at: 5820, step: 'measure' },
  { id: 'gauge-verdict-2', at: 6020, step: 'measure' },
  { id: 'values-line', at: 6170, step: 'measure' },
  { id: 'gauge-verdict-3', at: 6220, step: 'measure' },
  // Step 3: command line, then four finding tags 140 ms apart.
  { id: 'findings-start', at: 6470, step: 'findings' },
  { id: 'finding-1', at: 6620, step: 'findings' },
  { id: 'finding-2', at: 6760, step: 'findings' },
  { id: 'finding-3', at: 6900, step: 'findings' },
  { id: 'finding-4', at: 7040, step: 'findings' },
  { id: 'found-line', at: 7120, step: 'findings' },
  // Step 4: command line and the progress bar (1.1 seconds).
  { id: 'assistant-start', at: 7470, step: 'assistant' },
  // "ready" line; the last step counts as complete.
  { id: 'ready', at: 8420, step: 'assistant' },
  // Switch to the result: the flow is done.
  { id: 'result', at: 8870, step: 'assistant' },
] as const satisfies readonly CueSpec[];

export type CheckCueId = (typeof CHECK_TIMELINE)[number]['id'];

export interface CheckCue {
  readonly id: CheckCueId;
  /** Milliseconds from the start of the run. */
  readonly at: number;
  readonly step: CheckStepId;
}

/** Reaching this cue ends the run. */
export const FINAL_CUE: CheckCueId = 'result';
