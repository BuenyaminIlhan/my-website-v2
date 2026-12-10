/**
 * The copy written before the relaunch: language files, the craftsmen page, the guide
 * articles and the visible text of index.html. src/app/i18n/text-rules.spec.ts scans
 * these files with the same rules as the new sections (text-rules.ts). Kept apart from
 * text-rules.ts so the data of the new sections and of these older files can change
 * independently.
 *
 * A file is named one by one, never a whole folder. A dash may stay only inside an exact
 * phrase listed in DASH_ALLOWANCES, a currency sign only inside one listed in
 * CURRENCY_ALLOWANCES, each with its reason; the spec also fails when such a phrase is no
 * longer in its file, so no allowance outlives its reason.
 * Keep this file free of non-erasable TypeScript syntax (no enums, no namespaces).
 */
import { checkRule } from './text-rules';

export interface ExistingCopyFile {
  /** Path relative to the repository root. */
  path: string;
  /** HTML: only what a visitor or a search result shows is read, see visibleHtmlText. */
  html?: true;
}

/** One exact phrase that may keep its dash or currency sign in one file. The reason is mandatory. */
export interface PhraseAllowance {
  file: string;
  phrase: string;
  reason: string;
}

const COMMENT = /<!--[^]*?-->/g;
const TAG = /<[^>]*>/g;
/** Attributes whose value a visitor or a link preview shows. */
const SHOWN_ATTRIBUTE = /\b(?:content|alt|title|aria-label|placeholder)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;

/** The same number of line breaks as the original, so line numbers stay true. */
const keepLines = (piece: string): string => '\n'.repeat(piece.split('\n').length - 1);

/**
 * The visible text of an HTML file: text between tags plus the shown attributes (title,
 * descriptions and image texts of the head). Comments and the rest of the markup are
 * dropped. Line breaks are kept, so a finding points at the right line (for an attribute:
 * the line where its tag begins).
 */
export function visibleHtmlText(html: string): string {
  return html
    .replace(COMMENT, keepLines)
    .replace(TAG, (tag) => {
      const shown = [...tag.matchAll(SHOWN_ATTRIBUTE)].map((m) => m[1] ?? m[2]);
      return ' ' + shown.join(' ') + ' ' + keepLines(tag);
    });
}

/** Blanks out the allowed phrases (same length, so columns stay put). */
export function maskPhrases(text: string, phrases: readonly string[]): string {
  let masked = text;
  for (const phrase of phrases) masked = masked.split(phrase).join(' '.repeat(phrase.length));
  return masked;
}

/** The rules an allowance may lift for its phrase. */
export type AllowedRule = 'dash' | 'currency';

/** Whether every allowance carries a reason and what its rule forbids, and is still found in its file. */
export function allowanceProblems(
  allowances: readonly PhraseAllowance[],
  textOf: (file: string) => string,
  rule: AllowedRule = 'dash',
): string[] {
  const problems: string[] = [];
  for (const a of allowances) {
    if (!a.reason.trim()) problems.push(`allowance "${a.phrase}" in ${a.file} has no reason`);
    if (checkRule(rule, a.phrase).length === 0) problems.push(`allowance "${a.phrase}" in ${a.file} holds no ${rule}`);
    if (!textOf(a.file).includes(a.phrase)) problems.push(`allowance "${a.phrase}" is no longer in ${a.file}`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Data. Legal notice and privacy policy are not listed on purpose: they are legal
// texts and stay word for word until the owner decides otherwise.
// ---------------------------------------------------------------------------

export const EXISTING_COPY_FILES: readonly ExistingCopyFile[] = [
  { path: 'src/app/i18n/de.ts' },
  { path: 'src/app/i18n/en.ts' },
  { path: 'src/index.html', html: true },
  { path: 'src/app/i18n/de-handwerker.ts' },
  { path: 'src/app/blog/blog-data.ts' },
];

const CRAFTSMEN = 'src/app/i18n/de-handwerker.ts';
const ARTICLES = 'src/app/blog/blog-data.ts';

/** Why a price range keeps its dash: it is the sign between two numbers, not a dash in a sentence. */
const PRICE_RANGE =
  'A price range of the market overview, numbers as the cost article states them; the sign joins two ' +
  'numbers and is not a dash in a sentence.';

export const DASH_ALLOWANCES: readonly PhraseAllowance[] = [
  {
    file: CRAFTSMEN,
    phrase: "metaTitle: 'Website für Handwerker — Kosten, Ablauf & Beispiele | Softlyx'",
    reason: 'Title of the craftsmen page, unchanged on purpose: Google knows the page by it (task 1.46).',
  },
  { file: CRAFTSMEN, phrase: 'etwa 5–20 € im Monat', reason: PRICE_RANGE },
  { file: CRAFTSMEN, phrase: 'meist 30–100 € im Monat', reason: PRICE_RANGE },
  {
    file: ARTICLES,
    phrase: "metaTitle: '5 Anzeichen für ein Website-Redesign — Checkliste 2026',",
    reason: 'Title of the article, unchanged on purpose: Google knows the page by it (task 1.47).',
  },
  { file: ARTICLES, phrase: 'ca. 10–40 € / Monat', reason: PRICE_RANGE },
  { file: ARTICLES, phrase: 'ca. 1.500–5.000 € einmalig', reason: PRICE_RANGE },
  { file: ARTICLES, phrase: 'oft 5.000–15.000 € und mehr', reason: PRICE_RANGE },
  { file: ARTICLES, phrase: 'etwa 5–20 € im Monat', reason: PRICE_RANGE },
];

/** Why a market figure may name euros: it says what websites cost elsewhere, not a price of mine. */
const MARKET_FIGURE =
  'A figure of the market overview: what websites and their running costs cost elsewhere, in euros, as the ' +
  'cost article states it. service-page.spec checks every number of the craftsmen page against that article.';

/**
 * The only places in these files that may name euros. The rule stays on for everything else, so a
 * new price in the questions of the craftsmen page or in the other article fails the spec.
 */
export const CURRENCY_ALLOWANCES: readonly PhraseAllowance[] = [
  {
    file: CRAFTSMEN,
    phrase: 'Teaser (0 bis 15.000 Euro)',
    reason: 'A code comment that names the source of the market overview; no visitor sees it.',
  },
  { file: CRAFTSMEN, phrase: 'Am Markt ist zwischen 0 und 15.000 Euro alles zu haben.', reason: MARKET_FIGURE },
  { file: CRAFTSMEN, phrase: 'etwa 5–20 € im Monat', reason: MARKET_FIGURE },
  { file: CRAFTSMEN, phrase: 'meist 30–100 € im Monat', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'Zwischen 0 Euro und 15.000 Euro ist am Markt alles zu haben.', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'ca. 10–40 € / Monat', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'ca. 1.500–5.000 € einmalig', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'oft 5.000–15.000 € und mehr', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'um Tausende Euro unterscheiden', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'etwa 5–20 € im Monat', reason: MARKET_FIGURE },
  { file: ARTICLES, phrase: 'meist zwischen 30 und 100 € monatlich', reason: MARKET_FIGURE },
];
