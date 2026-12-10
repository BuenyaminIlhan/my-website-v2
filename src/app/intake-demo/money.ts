import type { Lang } from '../i18n/translations';

/**
 * Amounts of the demo's invented invoices. The data holds whole cents; the sign is
 * added here, so the copy itself names no amount in euros (see testing/text-rules.ts).
 */

/** "1.234,56" in German, "1,234.56" in English: two decimals, grouped thousands. */
export function formatAmount(cents: number, lang: Lang): string {
  const [whole, decimals] = (Math.abs(cents) / 100).toFixed(2).split('.');
  const [group, point] = lang === 'de' ? ['.', ','] : [',', '.'];
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, group);
  return `${cents < 0 ? '-' : ''}${grouped}${point}${decimals}`;
}

/** The amount with the euro sign where each language puts it: "371,28 €", "€371.28". */
export function formatMoney(cents: number, lang: Lang): string {
  const amount = formatAmount(cents, lang);
  return lang === 'de' ? `${amount}\u00a0€` : `€${amount}`;
}
