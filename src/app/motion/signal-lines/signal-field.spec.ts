import { describe, it, expect } from 'vitest';
import {
  FieldSize,
  LINES_NARROW,
  LINES_WIDE,
  MAX_CANVAS_PIXELS,
  Rect,
  SEED_SPREAD_MS,
  SignalField,
  TAIL_STEPS,
  Trace,
  canvasScale,
  createTrace,
  fallbackTarget,
  lineCount,
  pointAlong,
  spawnTrace,
  stepTrace,
} from './signal-field';

/** Small seeded generator (mulberry32), so every run sees the same lines. */
function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const WIDE: FieldSize = { width: 1280, height: 860, target: { x: 716, y: 150, width: 500, height: 560 } };
const NARROW: FieldSize = { width: 390, height: 1400, target: { x: 20, y: 820, width: 350, height: 520 } };

const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;

/** The end lies in the part of the target the prototype aims at. */
function endsInside(trace: Trace, target: Rect): boolean {
  const height = Math.min(target.height, 900);
  return (
    trace.xs[3] >= target.x + 0.2 * target.width - 1e-6 &&
    trace.xs[3] <= target.x + 0.8 * target.width + 1e-6 &&
    trace.ys[3] >= target.y + 0.15 * height - 1e-6 &&
    trace.ys[3] <= target.y + 0.7 * height + 1e-6
  );
}

/** Straight, 45 degrees, straight: the circuit-board look of the prototype. */
function isCircuitPath(trace: Trace): boolean {
  const { xs, ys } = trace;
  const straight = (i: number) => near(xs[i], xs[i + 1]) || near(ys[i], ys[i + 1]);
  const diagonal = near(Math.abs(xs[2] - xs[1]), Math.abs(ys[2] - ys[1]));
  return straight(0) && diagonal && straight(2);
}

function spawnMany(size: FieldSize, count = 200): Trace[] {
  const random = seeded(7);
  return Array.from({ length: count }, () => {
    const trace = createTrace();
    spawnTrace(trace, size, 0, random);
    return trace;
  });
}

describe('signal field geometry', () => {
  describe('canvasScale', () => {
    it('follows the screen up to a ratio of 2', () => {
      expect(canvasScale(1280, 860, 1)).toBe(1);
      expect(canvasScale(390, 900, 1.5)).toBe(1.5);
      expect(canvasScale(390, 900, 3)).toBe(2);
    });

    it('treats a missing ratio as 1', () => {
      expect(canvasScale(390, 900, 0)).toBe(1);
    });

    it('keeps a very large canvas under the pixel budget', () => {
      const scale = canvasScale(2560, 1400, 2);
      expect(scale).toBeLessThan(2);
      expect(2560 * scale * 1400 * scale).toBeLessThanOrEqual(MAX_CANVAS_PIXELS + 1);
    });
  });

  it('runs fewer lines on narrow screens', () => {
    expect(lineCount(390)).toBe(LINES_NARROW);
    expect(lineCount(699)).toBe(LINES_NARROW);
    expect(lineCount(700)).toBe(LINES_WIDE);
    expect(lineCount(1280)).toBe(LINES_WIDE);
  });

  describe('wide layout with a target', () => {
    const traces = spawnMany(WIDE);

    it('starts every line on an edge of the hero', () => {
      for (const t of traces) {
        const onEdge = t.ys[0] === 0 || t.ys[0] === WIDE.height || t.xs[0] === WIDE.width || t.xs[0] === 0;
        expect(onEdge).toBe(true);
      }
    });

    it('starts lines on the top and bottom edges only right of the first quarter', () => {
      const topOrBottom = traces.filter(t => t.ys[0] === 0 || t.ys[0] === WIDE.height);
      expect(topOrBottom.length).toBeGreaterThan(0);
      for (const t of topOrBottom) expect(t.xs[0]).toBeGreaterThanOrEqual(WIDE.width * 0.25 - 12);
    });

    it('ends every line inside the target', () => {
      for (const t of traces) expect(endsInside(t, WIDE.target as Rect)).toBe(true);
    });

    it('draws each line straight, diagonal, straight, and knows its length', () => {
      for (const t of traces) {
        expect(isCircuitPath(t)).toBe(true);
        expect(near(t.length, t.segments[0] + t.segments[1] + t.segments[2])).toBe(true);
      }
    });

    it('gives pulses a calm speed, a tail, and amber to about a third', () => {
      for (const t of traces) {
        expect(t.speed).toBeGreaterThanOrEqual(70);
        expect(t.speed).toBeLessThan(130);
        expect(t.tail).toBeGreaterThanOrEqual(80);
        expect(t.tail).toBeLessThan(150);
      }
      const amber = traces.filter(t => t.amber).length / traces.length;
      expect(amber).toBeGreaterThan(0.15);
      expect(amber).toBeLessThan(0.45);
    });

    it('aims only at the upper 900 pixels of a very tall target', () => {
      const tall: FieldSize = { ...WIDE, height: 2400, target: { x: 716, y: 100, width: 500, height: 2000 } };
      for (const t of spawnMany(tall, 50)) expect(t.ys[3]).toBeLessThanOrEqual(100 + 0.7 * 900 + 1e-6);
    });
  });

  describe('narrow layout with a target', () => {
    const traces = spawnMany(NARROW);
    const target = NARROW.target as Rect;

    it('starts lines on the side edges level with or below the target, or on the bottom edge', () => {
      for (const t of traces) {
        const side = t.xs[0] === 0 || t.xs[0] === NARROW.width;
        expect(side || t.ys[0] === NARROW.height).toBe(true);
        if (side) expect(t.ys[0]).toBeGreaterThanOrEqual(target.y * 0.55 - 12);
      }
    });

    it('ends every line inside the target', () => {
      for (const t of traces) {
        expect(endsInside(t, target)).toBe(true);
        expect(isCircuitPath(t)).toBe(true);
      }
    });
  });

  describe('without a target', () => {
    it('converges on the right column on wide screens', () => {
      const size: FieldSize = { width: 1280, height: 860, target: null };
      const stand = fallbackTarget(1280, 860);
      expect(stand.x).toBeGreaterThan(640);
      for (const t of spawnMany(size, 50)) expect(endsInside(t, stand)).toBe(true);
    });

    it('converges on a band in the lower part on narrow screens (phone layout)', () => {
      const size: FieldSize = { width: 390, height: 900, target: null };
      const stand = fallbackTarget(390, 900);
      expect(stand.y).toBeGreaterThan(450);
      for (const t of spawnMany(size, 50)) {
        expect(endsInside(t, stand)).toBe(true);
        const side = t.xs[0] === 0 || t.xs[0] === 390;
        expect(side || t.ys[0] === 900).toBe(true);
      }
    });
  });

  describe('pointAlong', () => {
    const trace = spawnMany(WIDE, 1)[0];

    it('clamps to the start and the end', () => {
      pointAlong(trace, -50, 0);
      expect([trace.tailX[0], trace.tailY[0]]).toEqual([trace.xs[0], trace.ys[0]]);
      pointAlong(trace, trace.length + 50, 1);
      expect(near(trace.tailX[1], trace.xs[3]) && near(trace.tailY[1], trace.ys[3])).toBe(true);
    });

    it('reaches the second bend after the first two segments', () => {
      pointAlong(trace, trace.segments[0] + trace.segments[1], 2);
      expect(near(trace.tailX[2], trace.xs[2]) && near(trace.tailY[2], trace.ys[2])).toBe(true);
    });
  });

  describe('stepTrace', () => {
    const make = () => {
      const trace = spawnMany(WIDE, 1)[0];
      trace.startMs = 1000;
      return trace;
    };

    it('shows nothing before the start and stays alive', () => {
      const trace = make();
      expect(stepTrace(trace, 500)).toBe(true);
      expect(trace.lineAlpha).toBe(0);
      expect(trace.pulse).toBe(false);
    });

    it('moves the pulse head along the line at its speed, tail behind it', () => {
      const trace = make();
      const ms = 1000 + ((trace.length / 2) / trace.speed) * 1000;
      expect(stepTrace(trace, ms)).toBe(true);
      expect(trace.pulse).toBe(true);
      expect(trace.lineAlpha).toBeGreaterThan(0);
      expect(trace.lineAlpha).toBeLessThanOrEqual(0.05);
      const head = { x: trace.tailX[TAIL_STEPS], y: trace.tailY[TAIL_STEPS] };
      pointAlong(trace, trace.length / 2, 0);
      expect(near(head.x, trace.tailX[0]) && near(head.y, trace.tailY[0])).toBe(true);
    });

    it('skips the tail strokes that would lie before the start', () => {
      const trace = make();
      stepTrace(trace, 1000 + (trace.tail / 4 / trace.speed) * 1000);
      expect(trace.tailFrom).toBeGreaterThan(1);
      expect(trace.tailFrom).toBeLessThanOrEqual(TAIL_STEPS);
    });

    it('fades the line out after the pulse arrives, then reports it finished', () => {
      const trace = make();
      const arrive = 1000 + (trace.length / trace.speed) * 1000;
      expect(stepTrace(trace, arrive + 450)).toBe(true);
      expect(trace.pulse).toBe(false);
      expect(trace.lineAlpha).toBeGreaterThan(0);
      expect(trace.lineAlpha).toBeLessThan(0.05);
      expect(stepTrace(trace, arrive + 950)).toBe(false);
    });
  });

  describe('SignalField', () => {
    it('keeps 13 lines on wide screens and 7 on narrow ones, reusing the objects', () => {
      const field = new SignalField(seeded(3));
      field.resize(WIDE, 0);
      expect(field.traces.length).toBe(LINES_WIDE);
      const first = field.traces[0];
      field.resize(NARROW, 0);
      expect(field.traces.length).toBe(LINES_NARROW);
      expect(field.traces[0]).toBe(first);
      field.resize(WIDE, 0);
      expect(field.traces.length).toBe(LINES_WIDE);
      expect([field.width, field.height]).toEqual([WIDE.width, WIDE.height]);
    });

    it('seeds lines as if they had been running for a while', () => {
      const field = new SignalField(seeded(4));
      field.resize(WIDE, 0);
      field.seed(10_000, SEED_SPREAD_MS);
      for (const t of field.traces) {
        expect(t.startMs).toBeGreaterThanOrEqual(10_000 - SEED_SPREAD_MS);
        expect(t.startMs).toBeLessThanOrEqual(10_000 + 1200);
      }
    });

    it('replaces a finished line in place with one that starts soon', () => {
      const field = new SignalField(seeded(5));
      field.resize(WIDE, 0);
      const trace = field.traces[0];
      const xs = trace.xs;
      trace.startMs = -1_000_000;
      field.step(0);
      expect(field.traces[0]).toBe(trace);
      expect(trace.xs).toBe(xs);
      expect(trace.startMs).toBeGreaterThanOrEqual(0);
      expect(trace.startMs).toBeLessThanOrEqual(1400);
    });

    it('draws a still frame with every line visible and each pulse mid-way', () => {
      const field = new SignalField(seeded(6));
      field.resize(NARROW, 0);
      field.still(5000);
      for (const t of field.traces) {
        expect(t.lineAlpha).toBeGreaterThan(0);
        expect(t.pulse).toBe(true);
        expect(endsInside(t, NARROW.target as Rect)).toBe(true);
      }
    });
  });
});
