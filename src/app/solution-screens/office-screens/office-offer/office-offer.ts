import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Lang } from '../../../i18n/translations';
import type { ScreensOffer, ScreensOfferRow } from '../../../i18n/sections/screens-office.en';
import { formatAmount } from '../../../intake-demo/money';

/** The sign of the two price columns. Added here: the texts name no currency (testing/text-rules.ts). */
export const OFFER_CURRENCY = '€';

/** One row of the quote as it is printed. */
export interface PrintedRow {
  readonly pos: number;
  readonly item: string;
  readonly flag?: string;
  readonly qty: string;
  readonly unit: string;
  readonly total: string;
}

/** "9,00 m²" for a measured quantity, "1 St." for a count; a fixed space keeps number and unit together. */
export function printedQuantity(row: ScreensOfferRow, lang: Lang): string {
  const amount = row.measured ? formatAmount(Math.round(row.quantity * 100), lang) : String(row.quantity);
  return `${amount}\u00a0${row.unit}`;
}

/** The rows of the quote with position, quantity and amounts formatted for the language. */
export function printedRows(rows: readonly ScreensOfferRow[], lang: Lang): PrintedRow[] {
  return rows.map((row, i) => ({
    pos: i + 1,
    item: row.item,
    flag: row.flag,
    qty: printedQuantity(row, lang),
    unit: formatAmount(row.unitCents, lang),
    total: formatAmount(row.totalCents, lang),
  }));
}

/**
 * The quote on paper, in the business's own letterhead: firm, number and date, to
 * whom, the rows as a table of five columns, the sums and where the prices come from.
 * The row whose quantity is only estimated is marked. Where the paper is narrow, each
 * row puts its numbers on a second line, in the same columns.
 *
 * Part of a picture: the table is drawn with blocks on a grid, not as a table for
 * assistive tech; the block gives the picture its text alternative.
 */
@Component({
  selector: 'app-office-offer',
  templateUrl: './office-offer.html',
  styleUrl: './office-offer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OfficeOffer {
  readonly offer = input.required<ScreensOffer>();
  readonly lang = input.required<Lang>();

  readonly currency = OFFER_CURRENCY;
  readonly rows = computed(() => printedRows(this.offer().rows, this.lang()));
  readonly net = computed(() => formatAmount(this.offer().netCents, this.lang()));
  readonly vat = computed(() => formatAmount(this.offer().vatCents, this.lang()));
  readonly gross = computed(() => formatAmount(this.offer().grossCents, this.lang()));
}
