/**
 * The page sketch of the check console as plain data, in the coordinates of a
 * 600 by 380 view box (docs/entwurf/startseite-entwurf-2.html, "#wfSvg"). Each
 * shape starts drawing `delay` milliseconds after the sketch begins; `thin` marks
 * the quieter detail lines. The template renders the shapes in this order.
 */

interface ShapeBase {
  /** Milliseconds after the start of the drawing. */
  readonly delay: number;
  readonly thin?: boolean;
}

export interface WireRect extends ShapeBase {
  readonly kind: 'rect';
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

export interface WireLine extends ShapeBase {
  readonly kind: 'line';
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

export interface WireCircle extends ShapeBase {
  readonly kind: 'circle';
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

export interface WirePolyline extends ShapeBase {
  readonly kind: 'polyline';
  readonly points: string;
}

export interface WirePath extends ShapeBase {
  readonly kind: 'path';
  readonly d: string;
}

export type WireShape = WireRect | WireLine | WireCircle | WirePolyline | WirePath;

export interface WireSpot {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

type Box = readonly [x: number, y: number, width: number, height: number];

const rect = ([x, y, width, height]: Box, radius: number, delay: number, thin = false): WireRect =>
  ({ kind: 'rect', x, y, width, height, radius, delay, thin });
const line = ([x1, y1, x2, y2]: Box, delay: number): WireLine => ({ kind: 'line', x1, y1, x2, y2, delay, thin: true });
const circle = ([cx, cy]: readonly [number, number], r: number, delay: number, thin = true): WireCircle =>
  ({ kind: 'circle', cx, cy, r, delay, thin });

/** Time from the start of the drawing until the last shape is complete. */
export const WIRE_DRAW_MS = 1100;

/** The sketch: browser frame, header, hero, three service cards, the service area strip. */
export const WIRE_SHAPES: readonly WireShape[] = [
  // Browser window, its bar, the three window dots and the address field.
  rect([1, 1, 598, 378], 12, 0),
  { kind: 'line', x1: 1, y1: 36, x2: 599, y2: 36, delay: 100 },
  circle([22, 18], 4, 150, false),
  circle([38, 18], 4, 200, false),
  circle([54, 18], 4, 250, false),
  rect([160, 9, 280, 18], 9, 200, true),
  // Logo, navigation and the call button.
  rect([28, 54, 64, 12], 2, 300),
  line([352, 60, 384, 60], 340),
  line([398, 60, 430, 60], 380),
  line([444, 60, 476, 60], 420),
  rect([494, 50, 78, 20], 10, 460),
  // Headline, text and button of the hero, and its picture.
  rect([28, 94, 250, 16], 2, 420),
  rect([28, 118, 188, 16], 2, 470),
  line([28, 150, 262, 150], 520),
  line([28, 162, 232, 162], 560),
  rect([28, 178, 96, 24], 12, 600),
  rect([318, 88, 254, 120], 6, 480),
  { kind: 'polyline', points: '330,196 388,140 426,172 462,148 560,196', delay: 640, thin: true },
  circle([530, 116], 10, 680),
  // Three service cards with icon and two text lines each.
  rect([28, 228, 172, 84], 6, 620),
  rect([214, 228, 172, 84], 6, 680),
  rect([400, 228, 172, 84], 6, 740),
  circle([52, 254], 10, 760),
  circle([238, 254], 10, 800),
  circle([424, 254], 10, 840),
  line([42, 282, 168, 282], 820),
  line([42, 294, 130, 294], 860),
  line([228, 282, 354, 282], 880),
  line([228, 294, 316, 294], 920),
  line([414, 282, 540, 282], 940),
  line([414, 294, 502, 294], 980),
  // The service area strip with its map pin.
  rect([28, 326, 544, 38], 6, 900),
  { kind: 'path', d: 'M50 356c-5-6-8-9.5-8-13a8 8 0 0 1 16 0c0 3.5-3 7-8 13z', delay: 1000, thin: true },
  line([70, 345, 250, 345], 1040),
  line([70, 355, 190, 355], 1080),
];

/** The four places that light up: the three service cards, then the service area strip. */
export const WIRE_SPOTS: readonly WireSpot[] = [
  { x: 28, y: 228, width: 172, height: 84 },
  { x: 214, y: 228, width: 172, height: 84 },
  { x: 400, y: 228, width: 172, height: 84 },
  { x: 28, y: 326, width: 544, height: 38 },
];
