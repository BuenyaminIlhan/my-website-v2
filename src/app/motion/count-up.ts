/** Ease-out quartic, as in the prototype: fast start, long soft landing. 0 to 1 in, 0 to 1 out. */
export function easeOutQuart(progress: number): number {
  const rest = 1 - Math.min(1, Math.max(0, progress));
  return 1 - rest ** 4;
}

/** Time between two emitted values. About one frame at 60 Hz. */
export const COUNT_UP_STEP_MS = 16;

export interface CountUpOptions {
  /** Value to end on exactly. */
  readonly to: number;
  /** Where to start. Default 0. */
  readonly from?: number;
  /** Total time in milliseconds. Zero or less jumps to the target. */
  readonly durationMs: number;
  /** True: emit the target once, at once, and finish. Read by the caller at call time. */
  readonly reducedMotion?: boolean;
  /** Called with each whole-number value; the last call always has `to`. */
  readonly onValue: (value: number) => void;
  /** Called once after the last value. Not called after cancel(). */
  readonly onDone?: () => void;
}

export interface CountUp {
  /** Stops without emitting anything more. Safe to call twice or after the end. */
  cancel(): void;
}

/**
 * Counts from one number to another and emits whole numbers. No rendering, no
 * Angular. Scheduling: a chain of `setTimeout` calls, one per step of 16 ms, and the
 * progress is counted in steps (not read from a clock). That makes it run exactly
 * the same under fake timers, and a throttled background tab just counts slower.
 * `requestAnimationFrame` was not chosen because it is missing on the server and
 * fake-timer setups differ in whether they replace it. The caller must not call this
 * on the server (a pending timer would hold up the prerender); use `reducedMotion`
 * or skip the call there.
 */
export function countUp(options: CountUpOptions): CountUp {
  const { to, durationMs, reducedMotion = false, onValue, onDone } = options;
  const from = options.from ?? 0;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let cancelled = false;

  const finish = (): void => {
    timer = null;
    onValue(to);
    onDone?.();
  };

  if (reducedMotion || durationMs <= 0 || from === to) {
    finish();
    return { cancel: () => undefined };
  }

  const steps = Math.max(1, Math.ceil(durationMs / COUNT_UP_STEP_MS));
  let step = 0;
  const tick = (): void => {
    if (cancelled) return;
    step += 1;
    if (step >= steps) {
      finish();
      return;
    }
    onValue(Math.round(from + (to - from) * easeOutQuart(step / steps)));
    timer = setTimeout(tick, COUNT_UP_STEP_MS);
  };
  onValue(from);
  timer = setTimeout(tick, COUNT_UP_STEP_MS);

  return {
    cancel: () => {
      cancelled = true;
      if (timer !== null) clearTimeout(timer);
      timer = null;
    },
  };
}
