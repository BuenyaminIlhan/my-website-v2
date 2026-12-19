/** Texts around the reviews. The reviews themselves are data (config/reviews.ts), not text. */
export interface ReviewsText {
  eyebrow: string;
  heading: string;
  /** "Bewertung schreiben": the link to the Google profile. */
  writeLink: string;
  /** How the reviews are collected and checked (UWG). */
  notice: string;
  /** Accessible name of the stars; {n} is replaced by the number. */
  starsLabel: string;
  sourceLabel: string;
}

export const reviewsDe: ReviewsText = {
  eyebrow: 'Stimmen',
  heading: 'Was Kunden über Softlyx sagen',
  writeLink: 'Bewertung schreiben',
  notice:
    'Alle Bewertungen stammen von Kunden, für die wir gebaut haben. Wir bitten jeden Kunden nach Abschluss um eine ' +
    'Bewertung, ohne Gegenleistung und ohne Vorgabe, und zeigen die Bewertungen ungekürzt und unbereinigt.',
  starsLabel: '{n} von 5 Sternen',
  sourceLabel: 'Quelle',
};
