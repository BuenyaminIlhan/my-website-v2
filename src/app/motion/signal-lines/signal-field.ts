/**
 * Geometry and per-frame state of the hero's signal lines (prototype:
 * docs/entwurf/startseite-entwurf-2.html, "Signallinien im Hero").
 *
 * Pure: no DOM, no canvas, no clock. Times come in as numbers (milliseconds on any
 * clock), randomness as a function. Every array is allocated when a trace is created;
 * stepping a frame and replacing a finished trace only write into those arrays, so the
 * frame loop allocates nothing.
 */

/** Returns a number in [0, 1), like Math.random. */
export type Random = () => number;

/** A rectangle in CSS pixels, relative to the top left corner of the canvas. */
export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

/** Highest device pixel ratio the canvas is drawn at (as in the prototype). */
export const MAX_PIXEL_RATIO = 2;
/** Upper bound for the canvas backing store in device pixels (about 1920 x 1040 at ratio 2); larger screens draw a little softer. */
export const MAX_CANVAS_PIXELS = 8_000_000;
/** From this width the lines come from top, bottom and right; below it from the sides (phone layout). */
export const WIDE_LAYOUT_MIN_WIDTH = 1000;
/** Below this width fewer lines run. */
export const FEW_LINES_BELOW_WIDTH = 700;
export const LINES_WIDE = 13;
export const LINES_NARROW = 7;
/** Number of short strokes that make up the fading tail of a pulse. */
export const TAIL_STEPS = 12;
/** On (re)start the lines look as if they had been running for up to this long. */
export const SEED_SPREAD_MS = 6000;

const GRID_PX = 24;
const FADE_IN_S = 0.7;
const FADE_OUT_S = 0.9;
const LINE_ALPHA = 0.05;
const MAX_TARGET_HEIGHT = 900;
const FIRST_START_MS = 1200;
const NEXT_START_MS = 1400;

/** One line: a start on an edge, two bends, an end inside the target. Mutable, reused. */
export interface Trace {
  /** Corner x and y: start, first bend, second bend, end. */
  readonly xs: Float64Array;
  readonly ys: Float64Array;
  /** Length of the three segments between the corners. */
  readonly segments: Float64Array;
  length: number;
  /** When the pulse leaves the start. */
  startMs: number;
  /** Pulse speed in pixels per second. */
  speed: number;
  /** Length of the pulse tail in pixels. */
  tail: number;
  amber: boolean;

  /* State of the current frame, written by stepTrace. */
  /** Opacity of the resting line; its start square uses 2.4 times this. 0 before the start. */
  lineAlpha: number;
  /** True while the pulse travels along the line. */
  pulse: boolean;
  /** Opacity of the brightest tail stroke and (scaled by the painter) of the head dot. */
  fade: number;
  /** First tail stroke to draw (strokes before it would lie before the start). */
  tailFrom: number;
  /** TAIL_STEPS + 1 points along the tail, oldest first; the last one is the head. */
  readonly tailX: Float64Array;
  readonly tailY: Float64Array;
}

/** Ratio between canvas pixels and CSS pixels: the screen's ratio, capped. */
export function canvasScale(width: number, height: number, pixelRatio: number): number {
  const ratio = Math.min(MAX_PIXEL_RATIO, pixelRatio > 0 ? pixelRatio : 1);
  const area = Math.max(1, width) * Math.max(1, height);
  return Math.min(ratio, Math.sqrt(MAX_CANVAS_PIXELS / area));
}

export function lineCount(width: number): number {
  return width < FEW_LINES_BELOW_WIDTH ? LINES_NARROW : LINES_WIDE;
}

/**
 * Where the lines converge when the hero has no measurable target (the console is not
 * there yet). Phone layout: a band in the lower part, where the console sits below the
 * copy. Wide layout: the right column.
 */
export function fallbackTarget(width: number, height: number): Rect {
  return width < WIDE_LAYOUT_MIN_WIDTH
    ? { x: width * 0.1, y: height * 0.62, width: width * 0.8, height: height * 0.3 }
    : { x: width * 0.58, y: height * 0.18, width: width * 0.34, height: height * 0.6 };
}

export function createTrace(): Trace {
  return {
    xs: new Float64Array(4),
    ys: new Float64Array(4),
    segments: new Float64Array(3),
    length: 0,
    startMs: 0,
    speed: 0,
    tail: 0,
    amber: false,
    lineAlpha: 0,
    pulse: false,
    fade: 0,
    tailFrom: 1,
    tailX: new Float64Array(TAIL_STEPS + 1),
    tailY: new Float64Array(TAIL_STEPS + 1),
  };
}

const between = (random: Random, from: number, to: number): number => from + random() * (to - from);
const snap = (value: number): number => Math.round(value / GRID_PX) * GRID_PX;

/** Start point on an edge. Writes into xs[0], ys[0]. Same split as the prototype. */
function placeStart(trace: Trace, field: FieldSize, top: number, random: Random): void {
  const { width, height } = field;
  const side = random();
  let x: number;
  let y: number;
  if (width < WIDE_LAYOUT_MIN_WIDTH) {
    if (side < 0.42) [x, y] = [0, snap(between(random, top * 0.55, height))];
    else if (side < 0.84) [x, y] = [width, snap(between(random, top * 0.55, height))];
    else [x, y] = [snap(between(random, 0, width)), height];
  } else if (side < 0.4) [x, y] = [snap(between(random, width * 0.3, width)), 0];
  else if (side < 0.7) [x, y] = [snap(between(random, width * 0.25, width)), height];
  else if (side < 0.85) [x, y] = [width, snap(between(random, 0, height))];
  else [x, y] = [0, snap(between(random, height * 0.5, height))];
  trace.xs[0] = x;
  trace.ys[0] = y;
}

/** Bends: straight along the longer axis, 45 degrees, straight again into the end. */
function placeBends(trace: Trace, random: Random): void {
  const { xs, ys } = trace;
  const dx = xs[3] - xs[0];
  const dy = ys[3] - ys[0];
  const gx = dx < 0 ? -1 : 1;
  const gy = dy < 0 ? -1 : 1;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (ax >= ay) {
    const run = (ax - ay) * between(random, 0.15, 0.75);
    xs[1] = xs[0] + gx * run;
    ys[1] = ys[0];
    xs[2] = xs[0] + gx * (run + ay);
    ys[2] = ys[3];
  } else {
    const run = (ay - ax) * between(random, 0.15, 0.75);
    xs[1] = xs[0];
    ys[1] = ys[0] + gy * run;
    xs[2] = xs[3];
    ys[2] = ys[0] + gy * (run + ax);
  }
}

/**
 * Gives a trace a new path and pulse. `target` null uses fallbackTarget. Allocates
 * nothing; used both for the first lines and to replace a finished one.
 */
export function spawnTrace(trace: Trace, field: FieldSize, startMs: number, random: Random): void {
  const { width, height } = field;
  const goal = field.target ?? fallbackTarget(width, height);
  const goalHeight = Math.min(goal.height, MAX_TARGET_HEIGHT);
  trace.xs[3] = goal.x + between(random, 0.2, 0.8) * goal.width;
  trace.ys[3] = goal.y + between(random, 0.15, 0.7) * goalHeight;
  placeStart(trace, field, goal.y, random);
  placeBends(trace, random);
  let length = 0;
  for (let i = 0; i < 3; i++) {
    const segment = Math.hypot(trace.xs[i + 1] - trace.xs[i], trace.ys[i + 1] - trace.ys[i]);
    trace.segments[i] = segment;
    length += segment;
  }
  trace.length = length;
  trace.startMs = startMs;
  trace.speed = between(random, 70, 130);
  trace.amber = random() < 0.3;
  trace.tail = between(random, 80, 150);
}

/** Writes the point `distance` pixels along the trace into tailX/tailY at `index`. */
export function pointAlong(trace: Trace, distance: number, index: number): void {
  const { xs, ys, segments } = trace;
  let rest = Math.max(0, distance);
  let i = 0;
  while (i < 2 && rest > segments[i]) {
    rest -= segments[i];
    i++;
  }
  const part = segments[i] > 0 ? Math.min(1, rest / segments[i]) : 0;
  trace.tailX[index] = xs[i] + (xs[i + 1] - xs[i]) * part;
  trace.tailY[index] = ys[i] + (ys[i + 1] - ys[i]) * part;
}

/**
 * Computes the state of one trace at `nowMs` (as the prototype's drawTrace).
 * Returns false once the trace has faded out and should be replaced.
 */
export function stepTrace(trace: Trace, nowMs: number): boolean {
  const age = (nowMs - trace.startMs) / 1000;
  trace.pulse = false;
  trace.lineAlpha = 0;
  if (age < 0) return true;
  const life = trace.length / trace.speed;
  const out = Math.max(0, (age - life) / FADE_OUT_S);
  if (out >= 1) return false;
  const fadeIn = Math.min(1, age / FADE_IN_S);
  trace.lineAlpha = LINE_ALPHA * fadeIn * (1 - out);
  trace.fade = fadeIn;
  const head = age * trace.speed;
  if (head >= trace.length) return true;
  trace.pulse = true;
  const tailStart = head - trace.tail;
  trace.tailFrom = tailStart >= 0 ? 1 : Math.max(1, Math.ceil((-tailStart * TAIL_STEPS) / trace.tail));
  for (let step = 0; step <= TAIL_STEPS; step++) {
    pointAlong(trace, tailStart + (trace.tail * step) / TAIL_STEPS, step);
  }
  return true;
}

export interface FieldSize {
  readonly width: number;
  readonly height: number;
  /** Where the lines converge, or null for the stand-in (see fallbackTarget). */
  readonly target: Rect | null;
}

/**
 * All traces of the hero. Sizes come from the component's observers; times from the
 * frame clock. The traces array keeps its objects for the lifetime of the field.
 */
export class SignalField {
  readonly traces: Trace[] = [];
  private size: FieldSize = { width: 1, height: 1, target: null };

  constructor(private readonly random: Random) {}

  get width(): number {
    return this.size.width;
  }

  get height(): number {
    return this.size.height;
  }

  /**
   * New size or target. Lines already running finish on their old path and come back
   * on a new one, so a resize does not make the picture jump; only the count adapts.
   */
  resize(size: FieldSize, nowMs: number): void {
    this.size = size;
    const count = lineCount(size.width);
    if (this.traces.length > count) this.traces.length = count;
    while (this.traces.length < count) {
      const trace = createTrace();
      spawnTrace(trace, size, nowMs + between(this.random, 0, NEXT_START_MS), this.random);
      this.traces.push(trace);
    }
  }

  /** New paths for all lines, as if they had been running for up to `spreadMs`. */
  seed(nowMs: number, spreadMs: number): void {
    for (const trace of this.traces) {
      const startMs = nowMs - between(this.random, 0, spreadMs) + between(this.random, 0, FIRST_START_MS);
      spawnTrace(trace, this.size, startMs, this.random);
    }
  }

  /** Computes the frame at `nowMs`; a line that has faded out starts again on a new path. */
  step(nowMs: number): void {
    for (const trace of this.traces) {
      if (stepTrace(trace, nowMs)) continue;
      spawnTrace(trace, this.size, nowMs + between(this.random, 0, NEXT_START_MS), this.random);
      stepTrace(trace, nowMs);
    }
  }

  /** One calm frame for reduced motion: every line drawn, each pulse caught mid-way. */
  still(nowMs: number): void {
    for (const trace of this.traces) {
      spawnTrace(trace, this.size, nowMs, this.random);
      trace.startMs = nowMs - (trace.length / trace.speed) * between(this.random, 0.3, 0.8) * 1000;
      stepTrace(trace, nowMs);
    }
  }
}
