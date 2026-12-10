import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  PLATFORM_ID,
  ViewEncapsulation,
  afterNextRender,
  effect,
  inject,
  input,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { WIRE_DRAW_MS, WIRE_SHAPES, WIRE_SPOTS } from './wireframe-shapes';

/** Each shape draws its line from start to end and fades in over the first tenth. */
const DRAW_KEYFRAMES: Keyframe[] = [
  { strokeDashoffset: 1, opacity: 0 },
  { opacity: 1, offset: 0.1 },
  { strokeDashoffset: 0, opacity: 1 },
];
const DRAW_EASING = 'cubic-bezier(.65, 0, .35, 1)';

/**
 * The sketch of a web page on the console's stage: it draws itself line by line,
 * a light beam sweeps over it and four places light up. Every state comes from an
 * input; the parent binds them to the run's cues.
 *
 * The shapes start at different moments. Their delays come from a data array and
 * go to the Web Animations API (`element.animate`), which writes no style
 * attribute. Without that API, with reduced motion, or when `drawn` is already true
 * at the first render, the sketch simply stands there complete.
 */
@Component({
  selector: 'app-check-wireframe',
  templateUrl: './check-wireframe.html',
  styleUrl: './check-wireframe.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  // Every selector starts with the "check-wireframe" block, as in the console's frame.
  encapsulation: ViewEncapsulation.None,
})
export class CheckWireframe {
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly injector = inject(Injector);

  /** The address in the sketch's address bar. */
  readonly address = input.required<string>();
  /** False: the sketch is blank. Turning true draws it. */
  readonly drawn = input(false);
  /** The light beam sweeps from the top to the bottom. */
  readonly scanning = input(false);
  /** The sweep is over: the beam fades. */
  readonly scanned = input(false);
  /** One flag per place in WIRE_SPOTS: true lights it up. */
  readonly lit = input<readonly boolean[]>([]);

  protected readonly shapes = WIRE_SHAPES;
  protected readonly spots = WIRE_SPOTS;

  private readonly shapeGroup = viewChild.required<ElementRef<SVGGElement>>('shapeGroup');
  private readonly spotRects = viewChildren<ElementRef<SVGRectElement>>('spot');

  private drawing: Animation[] = [];
  /** The last value of `drawn` seen; undefined before the first one. */
  private seenDrawn: boolean | undefined;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.stop();
    });
    effect(() => {
      const drawn = this.drawn();
      untracked(() => this.onDrawn(drawn));
    });
  }

  /** Where a lit place sits on screen. A layout read: call it once, at the moment it is needed. */
  spotRect(index: number): DOMRect | null {
    return this.spotRects()[index]?.nativeElement.getBoundingClientRect() ?? null;
  }

  private onDrawn(drawn: boolean): void {
    const before = this.seenDrawn;
    this.seenDrawn = drawn;
    if (!drawn) {
      this.stop();
      return;
    }
    if (before !== false || !this.isBrowser) return;
    afterNextRender({ write: () => this.draw() }, { injector: this.injector });
  }

  /** One pass of writes, no reads: an animation per shape with its own delay. */
  private draw(): void {
    if (this.destroyed || this.prefersReducedMotion()) return;
    const elements = Array.from(this.shapeGroup().nativeElement.children);
    if (typeof elements[0]?.animate !== 'function') return;
    this.drawing = elements.map((element, i) =>
      element.animate(DRAW_KEYFRAMES, {
        duration: WIRE_DRAW_MS,
        delay: this.shapes[i]?.delay ?? 0,
        easing: DRAW_EASING,
        fill: 'backwards',
      }),
    );
  }

  private stop(): void {
    this.drawing.forEach(animation => animation.cancel());
    this.drawing = [];
  }
}
