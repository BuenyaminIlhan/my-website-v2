/** Texts of the home page hero. Both languages share this shape. */
export interface HeroText {
  eyebrow: string;
  /** The three headline lines, each slides up on its own. */
  lines: readonly [string, string, string];
  /** Full stop after the last line, set in amber. */
  stop: string;
  lead: string;
  primary: string;
  secondary: string;
  rulerLeft: string;
  rulerRight: string;
}

export const heroEn: HeroText = {
  eyebrow: 'For businesses in Siegburg, Cologne, Bonn and the Rhein-Sieg district',
  lines: ['So nothing', 'piles up', 'in the office'],
  stop: '.',
  lead:
    'Softlyx builds software that thinks along with you. It takes in enquiries, prepares quotes and keeps track ' +
    'of what still lives on paper notes today. That leaves more time for the work you actually want to do.',
  primary: 'Book a call',
  secondary: 'What Softlyx does for you',
  rulerLeft: 'softlyx_ / Siegburg',
  rulerRight: '50.80° N 7.21° E',
};
