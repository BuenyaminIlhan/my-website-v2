import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  InjectionToken,
  PLATFORM_ID,
  afterNextRender,
  effect,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { REDUCED_MOTION } from '../reduced-motion';
import { onMotionSwitch } from '../motion-pause';
import { Rect, SEED_SPREAD_MS, SignalField, canvasScale } from './signal-field';
import { Palette, paintField, readPalette } from './signal-paint';

/** A burst of resize notifications is measured once, this long after the last one. */
const RESIZE_SETTLE_MS = 120;
/** Frames closer together than this are skipped: 120 Hz screens draw at 60. */
const MIN_FRAME_GAP_MS = 10;
const REDUCE_QUERY = '(prefers-reduced-motion: reduce)';

/** Requests and cancels animation frames. A token so tests can drive the loop frame by frame. */
export interface FrameScheduler {
  request(callback: FrameRequestCallback): number;
  cancel(id: number): void;
}

/**
 * The browser's requestAnimationFrame. Only touched when the loop runs, which is never
 * on the server. Angular's own scheduler uses the same browser function, which is why
 * specs override this token instead of stubbing the global.
 */
export const FRAME_SCHEDULER = new InjectionToken<FrameScheduler>('FRAME_SCHEDULER', {
  providedIn: 'root',
  factory: () => ({
    request: callback => requestAnimationFrame(callback),
    cancel: id => cancelAnimationFrame(id),
  }),
});

interface RunnerParts {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
  readonly doc: Document;
  /** The shared reduced-motion predicate, read at call time. */
  readonly reduced: () => boolean;
  readonly frames: FrameScheduler;
}

/**
 * Browser side of the lines: observers, listeners, the frame loop. Created only in the
 * browser, after the first render; destroy() ends every one of them.
 *
 * The loop runs while the canvas is in the viewport, the tab is visible and motion is
 * allowed. Sizes are measured in observer callbacks, never inside the loop.
 */
class SignalRunner {
  private readonly field = new SignalField(Math.random);
  private readonly palette: Palette;
  private target: Element | null = null;
  private measured = false;
  private inView = typeof IntersectionObserver !== 'function';
  private running = false;
  private reseed = false;
  private frameId = 0;
  private lastPaint = -Infinity;
  private settleTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly resizeObserver: ResizeObserver | null;
  private readonly viewObserver: IntersectionObserver | null;
  private readonly motionQuery: MediaQueryList | null;
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly doc: Document;
  private readonly reduced: () => boolean;
  private readonly frames: FrameScheduler;

  constructor(parts: RunnerParts) {
    this.canvas = parts.canvas;
    this.ctx = parts.ctx;
    this.doc = parts.doc;
    this.reduced = parts.reduced;
    this.frames = parts.frames;
    const win = this.doc.defaultView;
    // Colours are read once here, never per frame.
    this.palette = readPalette(win?.getComputedStyle(this.canvas) ?? null);
    this.resizeObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(this.onResize) : null;
    this.viewObserver =
      typeof IntersectionObserver === 'function' ? new IntersectionObserver(this.onIntersect) : null;
    this.motionQuery = typeof win?.matchMedia === 'function' ? win.matchMedia(REDUCE_QUERY) : null;
  }

  begin(target: Element | null): void {
    this.resizeObserver?.observe(this.canvas);
    this.viewObserver?.observe(this.canvas);
    this.doc.addEventListener('visibilitychange', this.onVisibility);
    this.motionQuery?.addEventListener('change', this.onMotion);
    this.setTarget(target);
    // Without a ResizeObserver: measure once now; the size then stays as it is.
    if (!this.resizeObserver) this.measure();
  }

  setTarget(target: Element | null): void {
    if (target === this.target) return;
    if (this.target) this.resizeObserver?.unobserve(this.target);
    this.target = target;
    // Observing fires a first notification, which measures the new target.
    if (target) this.resizeObserver?.observe(target);
    else if (this.measured) this.scheduleMeasure();
  }

  destroy(): void {
    this.halt();
    if (this.settleTimer !== null) clearTimeout(this.settleTimer);
    this.settleTimer = null;
    this.resizeObserver?.disconnect();
    this.viewObserver?.disconnect();
    this.doc.removeEventListener('visibilitychange', this.onVisibility);
    this.motionQuery?.removeEventListener('change', this.onMotion);
  }

  private readonly onResize = (): void => {
    // The first notification draws at once; later ones wait until resizing settles.
    if (this.measured) this.scheduleMeasure();
    else this.measure();
  };

  private readonly onIntersect = (entries: IntersectionObserverEntry[]): void => {
    const last = entries[entries.length - 1];
    if (last) this.inView = last.isIntersecting;
    this.sync();
  };

  private readonly onVisibility = (): void => this.sync();

  private readonly onMotion = (): void => this.motionChanged();

  /** The system setting or the footer switch changed: hold one still frame, or run again. */
  motionChanged(): void {
    if (this.reduced()) this.drawStill();
    else this.sync();
  }

  private scheduleMeasure(): void {
    if (this.settleTimer !== null) clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => {
      this.settleTimer = null;
      this.measure();
    }, RESIZE_SETTLE_MS);
  }

  /** The only place that reads layout: once per settled resize, never per frame. */
  private measure(): void {
    const box = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(box.width));
    const height = Math.max(1, Math.round(box.height));
    const scale = canvasScale(width, height, this.doc.defaultView?.devicePixelRatio ?? 1);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    // Assigning a size clears the canvas and resets its state, so only when it changes.
    if (this.canvas.width !== pixelWidth || this.canvas.height !== pixelHeight) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
    this.field.resize({ width, height, target: this.targetRect(box) }, performance.now());
    this.measured = true;
    if (this.reduced()) {
      this.drawStill();
      return;
    }
    // Redraw the current state right away, so a resize never shows an empty frame.
    paintField(this.ctx, this.field, this.palette);
    this.sync();
  }

  private targetRect(box: DOMRect): Rect | null {
    const rect = this.target?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    return { x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height };
  }

  private drawStill(): void {
    this.halt();
    if (!this.measured) return;
    this.field.still(performance.now());
    paintField(this.ctx, this.field, this.palette);
  }

  /** Starts or stops the loop to match visibility, tab state and the motion preference. */
  private sync(): void {
    const wanted = this.measured && this.inView && !this.doc.hidden && !this.reduced();
    if (wanted && !this.running) {
      this.running = true;
      this.reseed = true;
      this.frameId = this.frames.request(this.frame);
    } else if (!wanted) {
      this.halt();
    }
  }

  private halt(): void {
    this.running = false;
    if (this.frameId) this.frames.cancel(this.frameId);
    this.frameId = 0;
  }

  /** One frame: compute the field's state, draw it. No layout reads, no allocations. */
  private readonly frame = (now: number): void => {
    this.frameId = 0;
    if (!this.running) return;
    this.frameId = this.frames.request(this.frame);
    if (this.reseed) {
      // After a pause the lines pick up mid-flight instead of all restarting at once.
      this.reseed = false;
      this.field.seed(now, SEED_SPREAD_MS);
    } else if (now - this.lastPaint < MIN_FRAME_GAP_MS) {
      return;
    }
    this.lastPaint = now;
    this.field.step(now);
    paintField(this.ctx, this.field, this.palette);
  };
}

/**
 * Decorative signal lines on a canvas that fills the positioned parent: thin lines run
 * from the edges towards a target (the hero's console) with soft pulses on them.
 *
 * ```html
 * <app-signal-lines [target]="consoleSlot" />
 * ```
 *
 * The parent owns position, stacking and masking. Nothing happens on the server: the
 * prerendered HTML holds an empty canvas, and setup starts after the first render in
 * the browser. With reduced motion, or while the visitor paused motion, there is one
 * still frame and no loop.
 */
@Component({
  selector: 'app-signal-lines',
  templateUrl: './signal-lines.html',
  styleUrl: './signal-lines.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SignalLines {
  /**
   * Element the lines converge on, measured relative to the canvas. Null, or an
   * element without size (for example an empty slot), uses a stand-in area instead.
   */
  readonly target = input<Element | null>(null);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly frames = inject(FRAME_SCHEDULER);
  private runner: SignalRunner | null = null;
  private destroyed = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      this.runner?.destroy();
      this.runner = null;
    });
    effect(() => {
      const target = this.target();
      untracked(() => this.runner?.setTarget(target));
    });
    // The footer switch stops a running loop at once and starts it again on resume.
    onMotionSwitch(() => this.runner?.motionChanged());
    // Browser only and after the first render: the lines are never needed for first paint.
    afterNextRender(() => this.setUp());
  }

  private setUp(): void {
    if (!this.isBrowser || this.destroyed) return;
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    this.runner = new SignalRunner({
      canvas,
      ctx,
      doc: this.doc,
      reduced: this.prefersReducedMotion,
      frames: this.frames,
    });
    this.runner.begin(this.target());
  }
}
