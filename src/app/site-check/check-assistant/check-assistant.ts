import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import {
  ChatLog,
  type ChatMessage,
  type ChatPending,
  type ChatSuggestion,
} from '../../shared/chat-log/chat-log';
import { sectionText } from '../../i18n/sections/section-text';
import { checkAssistantDe } from '../../i18n/sections/check-assistant.de';
import { checkAssistantEn } from '../../i18n/sections/check-assistant.en';
import { checkAssistantTr } from '../../i18n/sections/check-assistant.tr';

/**
 * The example assistant of the check result: a fixed plumbing and heating firm answers
 * three suggested questions from stored texts. It owns the conversation state and lets
 * `app-chat-log` play it (dots, typing, reduced motion). Nothing here reads the
 * visitor's input or the visitor's website. The result view is destroyed on restart,
 * so a new run starts with a fresh conversation.
 */
@Component({
  selector: 'app-check-assistant',
  imports: [ChatLog],
  templateUrl: './check-assistant.html',
  styleUrl: './check-assistant.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckAssistant {
  protected readonly text = sectionText({ de: checkAssistantDe, en: checkAssistantEn, tr: checkAssistantTr });

  private readonly asked = signal<readonly string[]>([]);
  private readonly done = signal<readonly ChatMessage[]>([]);
  protected readonly pending = signal<ChatPending | null>(null);

  protected readonly messages = computed<readonly ChatMessage[]>(() => [
    { id: 'greeting', from: 'assistant', text: this.text().greeting },
    ...this.done(),
  ]);
  /** The questions not asked yet. */
  protected readonly open = computed<readonly ChatSuggestion[]>(() =>
    this.text()
      .questions.filter(q => !this.asked().includes(q.id))
      .map(q => ({ id: q.id, label: q.question })),
  );

  protected ask(suggestion: ChatSuggestion): void {
    const entry = this.text().questions.find(q => q.id === suggestion.id);
    if (!entry || this.asked().includes(entry.id) || this.pending()) return;
    this.asked.update(list => [...list, entry.id]);
    this.done.update(list => [...list, { id: `q-${entry.id}`, from: 'visitor', text: entry.question }]);
    this.pending.set({ id: `a-${entry.id}`, text: entry.answer });
  }

  protected settle(id: string): void {
    const pending = this.pending();
    if (!pending || pending.id !== id) return;
    this.done.update(list => [...list, { id, from: 'assistant', text: pending.text }]);
    this.pending.set(null);
  }
}
