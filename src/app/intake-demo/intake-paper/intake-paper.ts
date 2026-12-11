import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  viewChild,
} from '@angular/core';
import type { Lang } from '../../i18n/translations';
import type { IntakeDemoText, IntakeInvoice } from '../../i18n/sections/intake-demo.en';
import { formatAmount, formatMoney } from '../money';

/** The colour of the supplier's letterhead, one per kind of business (see the stylesheet). */
export type LetterheadTone = 'blue' | 'rust' | 'green' | 'violet';

/**
 * The incoming invoice: the mail caption, the PDF's name and the sheet itself, on paper.
 * While the AI reads, the fields it takes light up one after the other (steps 2 to 7)
 * and a reading line rests under the field being read.
 *
 * Part of the demo's picture: it carries no roles of its own, the frame gives the
 * picture its text alternative.
 */
@Component({
  selector: 'app-intake-paper',
  templateUrl: './intake-paper.html',
  styleUrl: './intake-paper.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'intake-col', '[class.is-on]': 'step() >= 0' },
})
export class IntakePaper {
  readonly invoice = input.required<IntakeInvoice>();
  readonly text = input.required<IntakeDemoText>();
  readonly lang = input.required<Lang>();
  readonly tone = input.required<LetterheadTone>();
  readonly step = input.required<number>();
  readonly running = input.required<boolean>();
  readonly reading = input.required<boolean>();

  readonly lines = computed(() =>
    this.invoice().lines.map((line) => ({ ...line, amount: formatAmount(line.cents, this.lang()) })),
  );
  readonly net = computed(() => formatAmount(this.invoice().netCents, this.lang()));
  readonly vat = computed(() => formatAmount(this.invoice().vatCents, this.lang()));
  readonly gross = computed(() => formatMoney(this.invoice().grossCents, this.lang()));

  private readonly sheet = viewChild.required<ElementRef<HTMLElement>>('sheet');
  private readonly scan = viewChild.required<ElementRef<HTMLElement>>('scan');

  constructor() {
    // The reading line glides under the field being read. Browser only: on the server,
    // and whenever nothing is read, it stays where the stylesheet puts it, unseen.
    afterRenderEffect(() => {
      const step = this.step();
      const scan = this.scan().nativeElement;
      if (!this.reading()) return;
      const sheet = this.sheet().nativeElement;
      const field = sheet.querySelector<HTMLElement>(`[data-read="${step}"]`);
      const top = field ? field.getBoundingClientRect().bottom - sheet.getBoundingClientRect().top + 2 : 0;
      scan.style.top = `${Math.round(top)}px`;
    });
  }

  /** Whether the field read at `step` is lit: from its step on. */
  lit(step: number): boolean {
    return this.step() >= step;
  }

  /** Whether the field read at `step` is the one being read right now. */
  now(step: number): boolean {
    return this.running() && this.step() === step;
  }
}
