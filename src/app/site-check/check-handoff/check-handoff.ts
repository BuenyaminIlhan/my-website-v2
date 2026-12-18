import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  InjectionToken,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { SITE_CONFIG } from '../../config/site.config';
import { sectionText } from '../../i18n/sections/section-text';
import { checkHandoffDe } from '../../i18n/sections/check-handoff.de';
import { CheckHandoffText, HANDOFF_HOST_PLACEHOLDER, checkHandoffEn } from '../../i18n/sections/check-handoff.en';
import { checkHandoffTr } from '../../i18n/sections/check-handoff.tr';
import { CheckRunInput } from '../check-input';
import { CheckFlow } from '../check-flow';

/** Where the visitor can reach the owner. Override it in tests; the default is SITE_CONFIG. */
export interface CheckContact {
  /** International format without '+'; empty hides the WhatsApp button. */
  readonly whatsappNumber: string;
  readonly email: string;
}

export const CHECK_CONTACT = new InjectionToken<CheckContact>('CHECK_CONTACT', {
  providedIn: 'root',
  factory: () => ({ whatsappNumber: SITE_CONFIG.whatsappNumber, email: SITE_CONFIG.email }),
});

/**
 * The prepared message. It names the host only for a site input; an example or a
 * description gets "my business" (the free text of a description is never used).
 * Nothing is measured, so no value ever goes in.
 */
export function handoffMessage(text: CheckHandoffText, input: CheckRunInput | null): string {
  if (input?.kind !== 'site') return text.messageWithoutSite;
  return text.messageWithSite.replace(HANDOFF_HOST_PLACEHOLDER, () => input.site);
}

export function whatsappLink(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function mailLink(address: string, subject: string, message: string): string {
  return `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

/**
 * The next step after the example: two links that open the visitor's own WhatsApp or
 * mail app with a prepared message, and a button that copies it. The page sends
 * nothing itself. Clipboard and selection are only touched on a click, so the
 * component renders the same on the server.
 */
@Component({
  selector: 'app-check-handoff',
  templateUrl: './check-handoff.html',
  styleUrl: './check-handoff.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckHandoff {
  private readonly flow = inject(CheckFlow);
  private readonly contact = inject(CHECK_CONTACT);
  private readonly document = inject(DOCUMENT);
  private readonly messageEl = viewChild<ElementRef<HTMLElement>>('messageText');

  protected readonly text = sectionText({ de: checkHandoffDe, en: checkHandoffEn, tr: checkHandoffTr });
  protected readonly message = computed(() => handoffMessage(this.text(), this.flow.input()));
  protected readonly whatsappHref = computed(() =>
    this.contact.whatsappNumber ? whatsappLink(this.contact.whatsappNumber, this.message()) : null,
  );
  protected readonly mailHref = computed(() =>
    mailLink(this.contact.email, this.text().mailSubject, this.message()),
  );
  /** The feedback line: empty until the visitor has pressed the copy button. */
  protected readonly feedback = signal<'' | 'copied' | 'failed'>('');
  /** Counts presses, so the same feedback renders (and is announced) anew each time. */
  protected readonly pressCount = signal(0);
  protected readonly feedbackText = computed(() => {
    const kind = this.feedback();
    if (kind === 'copied') return this.text().copied;
    return kind === 'failed' ? this.text().copyFailed : '';
  });

  protected async copy(): Promise<void> {
    try {
      const clipboard = this.document.defaultView?.navigator.clipboard;
      if (!clipboard?.writeText) throw new Error('no clipboard');
      await clipboard.writeText(this.message());
      this.say('copied');
    } catch {
      this.selectMessage();
      this.say('failed');
    }
  }

  private say(kind: 'copied' | 'failed'): void {
    this.feedback.set(kind);
    this.pressCount.update(count => count + 1);
  }

  private selectMessage(): void {
    try {
      const node = this.messageEl()?.nativeElement;
      const selection = this.document.defaultView?.getSelection();
      if (!node || !selection) return;
      const range = this.document.createRange();
      range.selectNodeContents(node);
      selection.removeAllRanges();
      selection.addRange(range);
    } catch {
      /* Nothing to select: the feedback line still tells the visitor. */
    }
  }
}
