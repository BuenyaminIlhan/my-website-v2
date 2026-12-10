import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ChatLabels, ChatLog, ChatMessage, ChatPending, ChatSuggestion } from './chat-log';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { host } from '../../../testing/fixture';

const LABELS: ChatLabels = { visitor: 'Du', assistant: 'Assistent', log: 'Gespräch' };
const HELLO: ChatMessage = { id: 'm0', from: 'assistant', text: 'Guten Tag. Wobei kann ich helfen?' };
const CHIPS: ChatSuggestion[] = [
  { id: 'a', label: 'Was kostet das?' },
  { id: 'b', label: 'Wie lange dauert es?' },
];

/** A parent as the site uses it: the chosen suggestion disappears, the answer plays. */
@Component({
  imports: [ChatLog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-chat-log
      [messages]="messages()"
      [pending]="pending()"
      [suggestions]="chips()"
      [labels]="labels"
      (suggestionChosen)="ask($event)"
    />
  `,
})
class FocusHost {
  readonly labels = LABELS;
  readonly messages = signal<readonly ChatMessage[]>([HELLO]);
  readonly pending = signal<ChatPending | null>(null);
  readonly chips = signal<readonly ChatSuggestion[]>(CHIPS);

  ask(chip: ChatSuggestion): void {
    this.messages.update(list => [...list, { id: `q-${chip.id}`, from: 'visitor', text: chip.label }]);
    this.chips.update(list => list.filter(c => c.id !== chip.id));
    this.pending.set({ id: `a-${chip.id}`, text: `Antwort auf ${chip.label}` });
  }
}

describe('ChatLog focus after a chosen suggestion', () => {
  let fixture: ComponentFixture<FocusHost>;
  const chips = () => Array.from(host(fixture).querySelectorAll<HTMLButtonElement>('.chat-log__chip'));
  const log = () => host(fixture).querySelector<HTMLElement>('.chat-log__scroll');

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => false }] });
    fixture = TestBed.createComponent(FocusHost);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('moves to the conversation when the focused suggestion is chosen', () => {
    chips()[0].focus();
    expect(document.activeElement).toBe(chips()[0]);
    chips()[0].click();
    fixture.detectChanges();
    // The chosen suggestion is gone and the other one is disabled while the answer
    // plays: without this the focus would fall back to the page.
    expect(chips().map(chip => chip.disabled)).toEqual([true]);
    expect(document.activeElement).toBe(log());
  });

  it('stays where it is when the suggestion was not focused', () => {
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    chips()[0].click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });

  it('does not move when a suggestion is pressed while an answer plays', () => {
    chips()[0].focus();
    chips()[0].click();
    fixture.detectChanges();
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    chips()[0].click();
    expect(document.activeElement).toBe(outside);
    outside.remove();
  });
});
