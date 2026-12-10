import { Injectable, OnDestroy } from '@angular/core';
import { onMotionSwitch } from '../motion-pause';

/** Same thresholds as the prototype: an element counts as seen a little above the fold. */
const OBSERVER_OPTIONS: IntersectionObserverInit = { rootMargin: '0px 0px -6% 0px', threshold: 0.06 };

/**
 * If the observer has not reported even once after this long, it is broken (a rare
 * browser bug) and everything still waiting is shown at once. A working observer
 * reports every observed element right after `observe`, so this never fires there.
 */
const SILENCE_LIMIT_MS = 1500;

/**
 * One `IntersectionObserver` for the whole page, created on first use in the browser.
 * An element is dropped from it as soon as it was reported as visible. When the
 * visitor pauses motion in the footer, everything still waiting is shown at once, and
 * so is an element that focus moves into (a keyboard user must never land on
 * something that is still invisible).
 */
@Injectable({ providedIn: 'root' })
export class RevealObserver implements OnDestroy {
  private readonly waiting = new Map<Element, () => void>();
  private readonly focusListeners = new Map<Element, () => void>();
  private observer: IntersectionObserver | null = null;
  private silenceTimer: ReturnType<typeof setTimeout> | null = null;
  private heard = false;

  constructor() {
    onMotionSwitch(paused => {
      if (paused) this.releaseAll();
    });
  }

  /** True when this environment can observe at all; false on the server. */
  get supported(): boolean {
    return typeof IntersectionObserver === 'function';
  }

  /** Calls `onVisible` once, when `target` comes into view. Returns false if unsupported. */
  observe(target: Element, onVisible: () => void): boolean {
    const observer = this.ensureObserver();
    if (!observer) return false;
    this.waiting.set(target, onVisible);
    const onFocus = () => this.release(target);
    this.focusListeners.set(target, onFocus);
    target.addEventListener('focusin', onFocus);
    observer.observe(target);
    this.armSilenceTimer();
    return true;
  }

  unobserve(target: Element): void {
    if (!this.waiting.delete(target)) return;
    target.removeEventListener('focusin', this.focusListeners.get(target) ?? (() => undefined));
    this.focusListeners.delete(target);
    this.observer?.unobserve(target);
    if (this.waiting.size === 0) this.clearSilenceTimer();
  }

  ngOnDestroy(): void {
    this.clearSilenceTimer();
    this.observer?.disconnect();
    this.observer = null;
    for (const target of [...this.waiting.keys()]) this.unobserve(target);
  }

  private ensureObserver(): IntersectionObserver | null {
    if (this.observer) return this.observer;
    if (!this.supported) return null;
    this.observer = new IntersectionObserver(entries => this.onEntries(entries), OBSERVER_OPTIONS);
    return this.observer;
  }

  private onEntries(entries: readonly IntersectionObserverEntry[]): void {
    this.heard = true;
    this.clearSilenceTimer();
    for (const entry of entries) {
      if (entry.isIntersecting) this.release(entry.target);
    }
  }

  private release(target: Element): void {
    const onVisible = this.waiting.get(target);
    if (!onVisible) return;
    this.unobserve(target);
    onVisible();
  }

  private armSilenceTimer(): void {
    if (this.heard || this.silenceTimer !== null) return;
    this.silenceTimer = setTimeout(() => {
      this.silenceTimer = null;
      if (!this.heard) this.releaseAll();
    }, SILENCE_LIMIT_MS);
  }

  private releaseAll(): void {
    for (const target of [...this.waiting.keys()]) this.release(target);
  }

  private clearSilenceTimer(): void {
    if (this.silenceTimer === null) return;
    clearTimeout(this.silenceTimer);
    this.silenceTimer = null;
  }
}
