import { SignalField, TAIL_STEPS, Trace } from './signal-field';

/** The two colours the lines use. Read from the --sx-* tokens once, on setup. */
export interface Palette {
  /** Resting lines, start squares and the light pulses (--sx-text). */
  readonly line: string;
  /** Every third pulse or so (--sx-amber). */
  readonly amber: string;
}

/** The tokens' values in src/styles/_next-tokens.scss, used when reading them fails. */
export const FALLBACK_PALETTE: Palette = { line: '#f0ede4', amber: '#ff9d1f' };

/** Reads the colours from computed style; an empty or missing value keeps the fallback. */
export function readPalette(style: Pick<CSSStyleDeclaration, 'getPropertyValue'> | null): Palette {
  const read = (name: string, fallback: string): string => style?.getPropertyValue(name).trim() || fallback;
  return {
    line: read('--sx-text', FALLBACK_PALETTE.line),
    amber: read('--sx-amber', FALLBACK_PALETTE.amber),
  };
}

const LINE_WIDTH = 1;
const PULSE_WIDTH = 1.25;
const START_SQUARE = 3;
const START_ALPHA_FACTOR = 2.4;
const HEAD_RADIUS = 1.7;
const FULL_TURN = Math.PI * 2;

/**
 * Draws the state the field computed for this frame. Opacity goes through globalAlpha
 * and the colours are the two fixed strings, so no colour string is built per frame.
 */
export function paintField(ctx: CanvasRenderingContext2D, field: SignalField, palette: Palette): void {
  ctx.globalAlpha = 1;
  ctx.clearRect(0, 0, field.width, field.height);
  for (const trace of field.traces) paintTrace(ctx, trace, palette);
  ctx.globalAlpha = 1;
}

function paintTrace(ctx: CanvasRenderingContext2D, trace: Trace, palette: Palette): void {
  if (trace.lineAlpha <= 0) return;
  const { xs, ys } = trace;
  // Half-pixel offset: a one-pixel line on whole coordinates would smear over two pixels.
  ctx.lineWidth = LINE_WIDTH;
  ctx.strokeStyle = palette.line;
  ctx.globalAlpha = trace.lineAlpha;
  ctx.beginPath();
  ctx.moveTo(xs[0] + 0.5, ys[0] + 0.5);
  for (let i = 1; i < 4; i++) ctx.lineTo(xs[i] + 0.5, ys[i] + 0.5);
  ctx.stroke();

  ctx.fillStyle = palette.line;
  ctx.globalAlpha = Math.min(1, trace.lineAlpha * START_ALPHA_FACTOR);
  ctx.fillRect(xs[0] - START_SQUARE / 2, ys[0] - START_SQUARE / 2, START_SQUARE, START_SQUARE);

  if (trace.pulse) paintPulse(ctx, trace, trace.amber ? palette.amber : palette.line);
}

/** The pulse: short strokes that grow brighter towards the head, then a dot. */
function paintPulse(ctx: CanvasRenderingContext2D, trace: Trace, colour: string): void {
  const { tailX, tailY } = trace;
  const peak = (trace.amber ? 0.6 : 0.3) * trace.fade;
  ctx.lineWidth = PULSE_WIDTH;
  ctx.strokeStyle = colour;
  for (let step = trace.tailFrom; step <= TAIL_STEPS; step++) {
    ctx.globalAlpha = (step / TAIL_STEPS) * peak;
    ctx.beginPath();
    ctx.moveTo(tailX[step - 1], tailY[step - 1]);
    ctx.lineTo(tailX[step], tailY[step]);
    ctx.stroke();
  }
  ctx.globalAlpha = (trace.amber ? 0.85 : 0.5) * trace.fade;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(tailX[TAIL_STEPS], tailY[TAIL_STEPS], HEAD_RADIUS, 0, FULL_TURN);
  ctx.fill();
}
