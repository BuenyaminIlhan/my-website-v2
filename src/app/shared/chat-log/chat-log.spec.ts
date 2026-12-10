import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, signal, viewChild } from '@angular/core';
import {
  CHAT_TYPE_STEP_MS,
  ChatLabels,
  ChatLog,
  ChatMessage,
  ChatPending,
  ChatSuggestion,
} from './chat-log';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { host } from '../../../testing/fixture';

const LABELS: ChatLabels = { visitor: 'Du', assistant: 'Assistent', log: 'Gespräch' };
const HELLO: ChatMessage = { id: 'm0', from: 'assistant', text: 'Guten Tag. Wobei kann ich helfen?' };
const CHIPS: ChatSuggestion[] = [
  { id: 'a', label: 'Was kostet das?' },
  { id: 'b', label: 'Wie lange dauert es?' },
];
const ANSWER: ChatPending = { id: 'm2', text: 'Das hängt vom Umfang ab.' };

describe('ChatLog', () => {
  let fixture: ComponentFixture<ChatLog>;
  let log: ChatLog;
  let reduced: boolean;
  let done: string[];

  const set = (inputs: Record<string, unknown>) => {
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
  };
  const advance = (ms: number) => {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  };
  const el = () => host(fixture);
  const q = (selector: string) => el().querySelector<HTMLElement>(selector);
  const all = (selector: string) => Array.from(el().querySelectorAll<HTMLElement>(selector));
  const typed = () => all('.chat-log__text').map(node => node.textContent);
  const dots = () => q('.chat-log__typing');
  const chips = () => all('.chat-log__chip') as HTMLButtonElement[];

  const create = (platform?: string) => {
    TestBed.configureTestingModule({
      providers: [
        { provide: REDUCED_MOTION, useValue: () => reduced },
        ...(platform ? [{ provide: PLATFORM_ID, useValue: platform }] : []),
      ],
    });
    fixture = TestBed.createComponent(ChatLog);
    log = fixture.componentInstance;
    done = [];
    log.answerDone.subscribe(id => done.push(id));
    fixture.componentRef.setInput('labels', LABELS);
    fixture.componentRef.setInput('messages', [HELLO]);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    reduced = false;
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('showing a conversation', () => {
    beforeEach(() => create());

    it('shows the messages in order with who speaks', () => {
      set({ messages: [HELLO, { id: 'm1', from: 'visitor', text: 'Was kostet das?' }] });
      expect(typed()).toEqual([HELLO.text, 'Was kostet das?']);
      const bubbles = all('.chat-log__bubble');
      expect(bubbles[0].classList.contains('chat-log__bubble--assistant')).toBe(true);
      expect(bubbles[1].classList.contains('chat-log__bubble--visitor')).toBe(true);
      expect(bubbles[0].querySelector('.sr-only')?.textContent).toBe(`Assistent: ${HELLO.text}`);
      expect(bubbles[1].querySelector('.sr-only')?.textContent).toBe('Du: ');
    });

    it('is a polite log that announces additions only and can be scrolled by keyboard', () => {
      const scroller = q('.chat-log__scroll');
      expect(scroller?.getAttribute('role')).toBe('log');
      expect(scroller?.getAttribute('aria-live')).toBe('polite');
      expect(scroller?.getAttribute('aria-relevant')).toBe('additions');
      expect(scroller?.getAttribute('tabindex')).toBe('0');
      expect(scroller?.getAttribute('aria-label')).toBe('Gespräch');
    });

    it('puts text in as text: markup and script stay literal and create no element', () => {
      const evil = '<img src=x onerror="alert(1)"><script>alert(2)</script><b>bold</b> &amp; <a href="javascript:x">l</a>';
      set({
        messages: [
          { id: 'v', from: 'visitor', text: evil },
          { id: 'a', from: 'assistant', text: evil },
        ],
      });
      expect(typed()).toEqual([evil, evil]);
      expect(el().querySelectorAll('img, script, b, a')).toHaveLength(0);
      set({ pending: { id: 'p', text: evil }, thinkMs: 0 });
      advance(10);
      expect(typed()[2]).not.toContain('<b>') ;
      advance(5000);
      expect(typed()[2]).toBe(evil);
      expect(el().querySelectorAll('img, script, b, a')).toHaveLength(0);
    });

    it('keeps line breaks and wraps long words through styles, not markup', () => {
      set({ messages: [{ id: 'l', from: 'assistant', text: 'one\ntwo' }] });
      expect(typed()[0]).toBe('one\ntwo');
      expect(el().querySelectorAll('br')).toHaveLength(0);
    });
  });

  describe('playing an answer', () => {
    beforeEach(() => create());

    it('shows the dots first, then types the text out, then reports it done once', () => {
      set({ pending: ANSWER });
      expect(dots()).not.toBeNull();
      expect(typed()).toEqual([HELLO.text]);
      advance(899);
      expect(dots()).not.toBeNull();
      advance(1);
      expect(dots()).toBeNull();
      advance(CHAT_TYPE_STEP_MS * 3);
      const part = typed()[1] ?? '';
      expect(part.length).toBeGreaterThan(0);
      expect(part.length).toBeLessThan(ANSWER.text.length);
      expect(ANSWER.text.startsWith(part)).toBe(true);
      expect(done).toEqual([]);
      advance(2000);
      expect(typed()[1]).toBe(ANSWER.text);
      expect(done).toEqual(['m2']);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('types two characters per step for a short answer', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(0);
      expect(typed()[1]).toBe(ANSWER.text.slice(0, 2));
      advance(CHAT_TYPE_STEP_MS);
      expect(typed()[1]).toBe(ANSWER.text.slice(0, 4));
    });

    it('finishes a very long answer in a bounded time', () => {
      const text = 'Langer Satz mit Wörtern. '.repeat(400);
      set({ pending: { id: 'long', text }, thinkMs: 0 });
      advance(150 * CHAT_TYPE_STEP_MS + 20);
      expect(typed()[1]).toBe(text);
      expect(done).toEqual(['long']);
    });

    it('never cuts a pair of code units in half', () => {
      const text = 'a😀'.repeat(40);
      set({ pending: { id: 'e', text }, thinkMs: 0 });
      for (let i = 0; i < 60; i += 1) {
        advance(CHAT_TYPE_STEP_MS);
        const shown = typed()[1] ?? '';
        expect(/[\ud800-\udbff]$/.test(shown)).toBe(false);
      }
      expect(typed()[1]).toBe(text);
    });

    it('hands the full text to assistive technology at once and hides the typing from it', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(CHAT_TYPE_STEP_MS);
      const bubble = all('.chat-log__bubble')[1];
      expect(bubble.querySelector('.sr-only')?.textContent).toBe(`Assistent: ${ANSWER.text}`);
      expect(bubble.querySelector('.chat-log__text')?.getAttribute('aria-hidden')).toBe('true');
      expect(bubble.querySelector('.sr-only')?.closest('[aria-hidden="true"]')).toBeNull();
      expect(dots()?.getAttribute('aria-hidden') ?? 'true').toBe('true');
    });

    it('keeps the bubble element when the parent moves the answer into the messages', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(3000);
      const before = all('.chat-log__bubble')[1];
      set({ messages: [HELLO, { id: ANSWER.id, from: 'assistant', text: ANSWER.text }], pending: null });
      expect(all('.chat-log__bubble')).toHaveLength(2);
      expect(all('.chat-log__bubble')[1]).toBe(before);
      expect(typed()[1]).toBe(ANSWER.text);
    });

    it('drops an answer that is replaced while it plays, without reporting it', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(100);
      set({ pending: { id: 'm3', text: 'Neu.' } });
      advance(3000);
      expect(done).toEqual(['m3']);
      expect(typed()).toEqual([HELLO.text, 'Neu.']);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('reset and destroy leave nothing behind', () => {
    beforeEach(() => create());

    it('reset during the dots', () => {
      set({ pending: ANSWER });
      advance(300);
      log.reset();
      fixture.detectChanges();
      expect(vi.getTimerCount()).toBe(0);
      expect(dots()).toBeNull();
      advance(10_000);
      expect(typed()).toEqual([HELLO.text]);
      expect(done).toEqual([]);
    });

    it('reset in the middle of typing', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(CHAT_TYPE_STEP_MS * 3);
      expect(typed()).toHaveLength(2);
      expect(log.busy()).toBe(true);
      log.reset();
      fixture.detectChanges();
      expect(vi.getTimerCount()).toBe(0);
      expect(log.busy()).toBe(false);
      expect(typed()).toEqual([HELLO.text]);
      advance(10_000);
      expect(typed()).toEqual([HELLO.text]);
      expect(done).toEqual([]);
    });

    it('plays a new answer normally after a reset', () => {
      set({ pending: ANSWER, thinkMs: 0 });
      advance(100);
      log.reset();
      set({ pending: { id: 'n', text: 'Noch einmal.' } });
      advance(3000);
      expect(done).toEqual(['n']);
      expect(typed()[1]).toBe('Noch einmal.');
    });

    it.each([
      ['the dots', 100],
      ['typing', 900 + CHAT_TYPE_STEP_MS * 2],
    ])('destroy in the middle of %s', (_name, wait) => {
      set({ pending: ANSWER });
      advance(wait);
      fixture.destroy();
      // Let the framework's own change-detection timers run out; ours must not exist.
      vi.advanceTimersByTime(10_000);
      expect(vi.getTimerCount()).toBe(0);
      expect(done).toEqual([]);
    });
  });

  describe('waiting for an answer from elsewhere', () => {
    beforeEach(() => create());

    it('shows the dots without a timer, then plays the answer without a second delay', () => {
      set({ waiting: true, thinkMs: 0 });
      expect(dots()).not.toBeNull();
      expect(vi.getTimerCount()).toBe(0);
      advance(60_000);
      expect(dots()).not.toBeNull();
      set({ waiting: false, pending: ANSWER });
      advance(0);
      expect(dots()).toBeNull();
      advance(3000);
      expect(typed()[1]).toBe(ANSWER.text);
    });

    it('stops showing the dots when the call fails and the parent adds an error message', () => {
      set({ waiting: true });
      set({ waiting: false, messages: [HELLO, { id: 'err', from: 'assistant', text: 'Das hat nicht geklappt.' }] });
      expect(dots()).toBeNull();
      expect(typed()[1]).toBe('Das hat nicht geklappt.');
      expect(log.busy()).toBe(false);
    });
  });

  describe('suggestions', () => {
    beforeEach(() => create());

    it('are real buttons that emit the chosen suggestion', () => {
      set({ suggestions: CHIPS });
      const chosen: ChatSuggestion[] = [];
      log.suggestionChosen.subscribe(s => chosen.push(s));
      expect(chips().map(b => b.type)).toEqual(['button', 'button']);
      expect(chips().map(b => b.textContent?.trim())).toEqual(['Was kostet das?', 'Wie lange dauert es?']);
      chips()[1].click();
      expect(chosen).toEqual([CHIPS[1]]);
    });

    it('are disabled while an answer plays or is awaited, and enabled again after', () => {
      set({ suggestions: CHIPS });
      expect(chips().every(b => !b.disabled)).toBe(true);
      set({ pending: ANSWER, thinkMs: 0 });
      expect(chips().every(b => b.disabled)).toBe(true);
      const chosen: ChatSuggestion[] = [];
      log.suggestionChosen.subscribe(s => chosen.push(s));
      chips()[0].click();
      expect(chosen).toEqual([]);
      advance(3000);
      expect(chips().every(b => !b.disabled)).toBe(true);
      set({ waiting: true });
      expect(chips().every(b => b.disabled)).toBe(true);
    });

    it('render nothing when there are none', () => {
      expect(q('.chat-log__chips')).toBeNull();
    });
  });

  describe('busy', () => {
    beforeEach(() => create());

    it('is readable and reported on change', () => {
      const changes: boolean[] = [];
      log.busyChange.subscribe(b => changes.push(b));
      expect(log.busy()).toBe(false);
      set({ pending: ANSWER, thinkMs: 0 });
      expect(log.busy()).toBe(true);
      advance(3000);
      expect(log.busy()).toBe(false);
      expect(changes).toEqual([true, false]);
    });
  });

  describe('reduced motion', () => {
    it('shows the answer at once: no dots, no typing, no timer', () => {
      reduced = true;
      create();
      set({ pending: ANSWER });
      expect(dots()).toBeNull();
      expect(typed()[1]).toBe(ANSWER.text);
      expect(done).toEqual(['m2']);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('on the server', () => {
    it('shows the answer at once and schedules nothing', () => {
      create('server');
      set({ pending: ANSWER });
      expect(typed()[1]).toBe(ANSWER.text);
      expect(done).toEqual(['m2']);
      expect(vi.getTimerCount()).toBe(0);
    });
  });

  describe('scrolling', () => {
    it('keeps the newest message in view by scrolling the log, not the page', () => {
      create();
      const scroller = q('.chat-log__scroll') as HTMLElement;
      Object.defineProperty(scroller, 'scrollHeight', { value: 900, configurable: true });
      const intoView = vi.fn();
      scroller.scrollIntoView = intoView;
      set({ messages: [HELLO, { id: 'm1', from: 'visitor', text: 'Frage' }] });
      TestBed.tick();
      expect(scroller.scrollTop).toBe(900);
      expect(intoView).not.toHaveBeenCalled();
    });
  });
});

@Component({
  selector: 'app-test-parent',
  imports: [ChatLog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-chat-log
      [messages]="messages()"
      [pending]="pending()"
      [suggestions]="chips()"
      [labels]="labels"
      (suggestionChosen)="ask($event)"
      (answerDone)="settle($event)"
    />
  `,
})
class ParentHost {
  readonly labels = LABELS;
  readonly messages = signal<readonly ChatMessage[]>([HELLO]);
  readonly pending = signal<ChatPending | null>(null);
  readonly chips = signal<readonly ChatSuggestion[]>(CHIPS);
  readonly chat = viewChild.required(ChatLog);

  ask(chip: ChatSuggestion): void {
    this.messages.update(list => [...list, { id: `q-${chip.id}`, from: 'visitor', text: chip.label }]);
    this.chips.update(list => list.filter(c => c.id !== chip.id));
    this.pending.set({ id: `a-${chip.id}`, text: `Antwort auf ${chip.label}` });
  }

  settle(id: string): void {
    const answer = this.pending();
    if (!answer || answer.id !== id) return;
    this.messages.update(list => [...list, { id, from: 'assistant', text: answer.text }]);
    this.pending.set(null);
  }
}

describe('ChatLog inside a scripted parent', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => false }] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('plays a full question and answer round and ends with nothing pending', () => {
    const fixture = TestBed.createComponent(ParentHost);
    fixture.detectChanges();
    const root = host(fixture);
    (root.querySelectorAll('.chat-log__chip')[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(5000);
    fixture.detectChanges();
    const texts = Array.from(root.querySelectorAll('.chat-log__text')).map(n => n.textContent);
    expect(texts).toEqual([HELLO.text, 'Was kostet das?', 'Antwort auf Was kostet das?']);
    expect(fixture.componentInstance.pending()).toBeNull();
    expect(root.querySelectorAll('.chat-log__chip')).toHaveLength(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('can be reset by the parent in the middle of an answer', () => {
    const fixture = TestBed.createComponent(ParentHost);
    fixture.detectChanges();
    (host(fixture).querySelectorAll('.chat-log__chip')[0] as HTMLButtonElement).click();
    fixture.detectChanges();
    vi.advanceTimersByTime(1000);
    fixture.componentInstance.chat().reset();
    fixture.componentInstance.pending.set(null);
    fixture.componentInstance.messages.set([HELLO]);
    fixture.detectChanges();
    expect(vi.getTimerCount()).toBe(0);
    expect(host(fixture).querySelectorAll('.chat-log__bubble')).toHaveLength(1);
  });
});
