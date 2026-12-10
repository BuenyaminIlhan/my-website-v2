import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { onMotionSwitch } from '../../motion/motion-pause';

export type ChatSpeaker = 'visitor' | 'assistant';

/** A finished message. `id` must be unique within the log. */
export interface ChatMessage {
  readonly id: string;
  readonly from: ChatSpeaker;
  readonly text: string;
}

/** An assistant answer to play. Give it the `id` the message will have once it is in `messages`. */
export interface ChatPending {
  readonly id: string;
  readonly text: string;
}

/** A tappable suggestion. `id` is passed back untouched in `suggestionChosen`. */
export interface ChatSuggestion {
  readonly id: string;
  readonly label: string;
}

/** Words for screen readers, in the parent's language. */
export interface ChatLabels {
  /** Spoken before a visitor message, for example "You". */
  readonly visitor: string;
  /** Spoken before an assistant message, for example "Assistant". */
  readonly assistant: string;
  /** Accessible name of the scrollable log, for example "Conversation". Optional. */
  readonly log?: string;
}

type Phase = 'idle' | 'thinking' | 'typing' | 'settled';

/** Time between two typing steps. */
export const CHAT_TYPE_STEP_MS = 17;
/** The prototype types two characters per step; long answers take bigger steps. */
const MIN_CHARS_PER_STEP = 2;
/** An answer never takes more than this many steps, so a long one still finishes in about 2.5 s. */
const MAX_STEPS = 150;

interface ChatItem {
  readonly id: string;
  readonly from: ChatSpeaker;
  readonly text: string;
  /** What the eye sees: the whole text, or the part typed so far. */
  readonly shown: string;
}

/**
 * A conversation that plays an answer: typing dots first, then the text typed out.
 * The parent owns the conversation; this component only shows and plays it.
 *
 * ```html
 * <app-chat-log
 *   [messages]="messages()" [pending]="pending()" [waiting]="waiting()"
 *   [suggestions]="open()" [labels]="labels"
 *   (suggestionChosen)="ask($event)" (answerDone)="settle($event)" />
 * ```
 *
 * - Scripted answer: on a click, add the visitor message to `messages` and set
 *   `pending` to the answer. The dots show for `thinkMs`, then the text types out.
 *   On `answerDone(id)`, push `{ id, from: 'assistant', text }` to `messages` and
 *   set `pending` to null. Use the same id: the bubble then stays in place.
 * - Answer from a network: set `waiting` true when the question goes out (dots show,
 *   nothing types), then set `waiting` false and `pending` when the answer arrives
 *   (use `[thinkMs]="0"`). If the call fails, set `waiting` false and push an
 *   ordinary assistant message with the error text.
 * - Replacing `pending` while one plays drops the old one without `answerDone`.
 * - `reset()` stops everything and clears the playing answer. The parent clears
 *   `messages`, `pending` and `waiting` itself.
 *
 * Text is always inserted as text, never as markup. With reduced motion, and on the
 * server, an answer appears at once without dots or typing. Pausing motion in the
 * footer while an answer plays shows it whole at once.
 */
@Component({
  selector: 'app-chat-log',
  templateUrl: './chat-log.html',
  styleUrl: './chat-log.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChatLog {
  private readonly prefersReducedMotion = inject(REDUCED_MOTION);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');
  private timer: ReturnType<typeof setTimeout> | null = null;

  /** The finished conversation, oldest first. */
  readonly messages = input<readonly ChatMessage[]>([]);
  /** The assistant answer to play now, or null. */
  readonly pending = input<ChatPending | null>(null);
  /** True while the parent waits for an answer: shows the dots, types nothing. */
  readonly waiting = input(false);
  /** Time of the typing dots before the text starts, in ms. Use 0 when the dots come from `waiting`. */
  readonly thinkMs = input(900);
  /** Suggestions to tap. Disabled while an answer plays or is awaited. */
  readonly suggestions = input<readonly ChatSuggestion[]>([]);
  /** Words for screen readers. */
  readonly labels = input.required<ChatLabels>();

  /** The tapped suggestion. */
  readonly suggestionChosen = output<ChatSuggestion>();
  /** The id of a pending answer that has been typed out completely. */
  readonly answerDone = output<string>();
  /** Fires whenever `busy` changes. */
  readonly busyChange = output<boolean>();

  private readonly phase = signal<Phase>('idle');
  private readonly typed = signal(0);

  /** True while an answer is awaited or plays (dots or typing). Suggestions are disabled then. */
  readonly busy = computed(() => this.waiting() || this.phase() === 'thinking' || this.phase() === 'typing');
  protected readonly showDots = computed(
    () => this.phase() === 'thinking' || (this.waiting() && this.phase() !== 'typing'),
  );
  protected readonly items = computed<readonly ChatItem[]>(() => this.buildItems());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.cancel());
    effect(() => {
      const pending = this.pending();
      untracked(() => this.begin(pending));
    });
    let lastBusy = false;
    effect(() => {
      const busy = this.busy();
      untracked(() => {
        if (busy === lastBusy) return;
        lastBusy = busy;
        this.busyChange.emit(busy);
      });
    });
    afterRenderEffect(() => {
      this.items();
      this.showDots();
      const el = this.scroller()?.nativeElement;
      // Scrolls the log itself; scrollIntoView would move the page too.
      if (el) el.scrollTop = el.scrollHeight;
    });
    onMotionSwitch(paused => {
      if (paused) this.finishPlaying();
    });
  }

  /** Stops dots and typing, removes the playing answer and leaves no timer behind. */
  reset(): void {
    this.cancel();
    this.phase.set('idle');
    this.typed.set(0);
  }

  protected choose(suggestion: ChatSuggestion, chip: HTMLElement): void {
    if (this.busy()) return;
    // The parent usually removes the chosen suggestion, and the others are disabled
    // while the answer plays. A keyboard or screen reader user would be thrown back
    // to the page, so the focus moves to the conversation, where the answer appears.
    if (chip.ownerDocument.activeElement === chip) {
      this.scroller()?.nativeElement.focus({ preventScroll: true });
    }
    this.suggestionChosen.emit(suggestion);
  }

  private buildItems(): readonly ChatItem[] {
    const items: ChatItem[] = this.messages().map(m => ({ ...m, shown: m.text }));
    const pending = this.pending();
    const phase = this.phase();
    const visible = phase === 'typing' || phase === 'settled';
    if (pending && visible && !items.some(item => item.id === pending.id)) {
      const shown = phase === 'typing' ? pending.text.slice(0, this.typed()) : pending.text;
      items.push({ id: pending.id, from: 'assistant', text: pending.text, shown });
    }
    return items;
  }

  private begin(pending: ChatPending | null): void {
    this.cancel();
    this.typed.set(0);
    if (!pending) {
      this.phase.set('idle');
      return;
    }
    if (!this.isBrowser || this.prefersReducedMotion() || pending.text.length === 0) {
      this.settle(pending);
      return;
    }
    this.phase.set('thinking');
    this.timer = setTimeout(() => this.startTyping(pending), Math.max(0, this.thinkMs()));
  }

  private startTyping(pending: ChatPending): void {
    this.phase.set('typing');
    this.typeStep(pending);
  }

  private typeStep(pending: ChatPending): void {
    const text = pending.text;
    const size = Math.max(MIN_CHARS_PER_STEP, Math.ceil(text.length / MAX_STEPS));
    let next = this.typed() + size;
    // Never cut an emoji or other pair of code units in half.
    if (next < text.length && isHighSurrogate(text.charCodeAt(next - 1))) next += 1;
    if (next >= text.length) {
      this.settle(pending);
      return;
    }
    this.typed.set(next);
    this.timer = setTimeout(() => this.typeStep(pending), CHAT_TYPE_STEP_MS);
  }

  /** Dots or typing running: the answer stands there whole, as if typed to the end. */
  private finishPlaying(): void {
    const pending = this.pending();
    const phase = this.phase();
    if (!pending || (phase !== 'thinking' && phase !== 'typing')) return;
    this.cancel();
    this.settle(pending);
  }

  private settle(pending: ChatPending): void {
    this.timer = null;
    this.typed.set(pending.text.length);
    this.phase.set('settled');
    this.answerDone.emit(pending.id);
  }

  private cancel(): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
  }
}

function isHighSurrogate(code: number): boolean {
  return code >= 0xd800 && code <= 0xdbff;
}
