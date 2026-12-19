import type { SiteId } from './sites';

/**
 * Reviews and references, kept by hand (concept of 2026-12-19, section 6, decision A): no
 * Places API, no widget, no cookie, no third-party script. One list per site, so softlyx.tr
 * never shows the German reviews. Both start empty on purpose: real reviews and customer
 * names are entered by the sales role after the owner has chosen them.
 */
export interface Review {
  /** First name or initials, as the customer agreed to. */
  author: string;
  /** Town. */
  place: string;
  /** Date as written, e.g. "2027-02-14". */
  date: string;
  /** 1 to 5. */
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** Where the review stands; the only value is the Google profile. */
  source: 'Google';
}

/** A reference. The name only with the written consent of the customer, otherwise anonymous ("a roofing business from Hennef"). */
export interface Reference {
  name: string;
  /** What was built, one line. */
  work: string;
  quote?: string;
}

export interface SiteReviews {
  reviews: readonly Review[];
  references: readonly Reference[];
}

export type ReviewData = Record<SiteId, SiteReviews>;

export const REVIEW_DATA: ReviewData = {
  de: { reviews: [], references: [] },
  tr: { reviews: [], references: [] },
};
