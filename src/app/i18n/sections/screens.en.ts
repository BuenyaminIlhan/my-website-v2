/**
 * Shared words and types of the blocks "So sieht das bei Ihnen aus" on the solution
 * pages (src/app/solution-screens). Each block writes its own pictures and captions
 * (screens-<page>.de.ts and .en.ts); this file holds what every block repeats.
 */

/** The head of every block: a label without a number (the block may be absent) and the h2. */
export interface ScreensText {
  readonly eyebrow: string;
  readonly heading: string;
}

/** One numbered caption under the pictures: a short title, then one or two sentences. */
export interface ScreensCaption {
  readonly title: string;
  readonly text: string;
}

/** What every block says around its two pictures. */
export interface ScreensBlockText {
  /** The block's own h2, in place of the shared one. */
  readonly heading?: string;
  /** Under the h2. Must make clear that the business and its data are invented. */
  readonly lead: string;
  /** Text alternative of the phone picture: what it shows, in one or two sentences. */
  readonly phoneLabel: string;
  /** Text alternative of the window picture. */
  readonly windowLabel: string;
  /** Exactly three, in the order of the pins in the pictures. */
  readonly captions: readonly ScreensCaption[];
}

export const screensEn: ScreensText = {
  eyebrow: 'Example',
  heading: 'What this looks like for you',
};
