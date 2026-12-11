/** Texts of the home page hero. Both languages share this shape. */
export interface HeroText {
  eyebrow: string;
  /** The three headline lines, each slides up on its own. */
  lines: readonly [string, string, string];
  /** Full stop after the last line, set in amber. */
  stop: string;
  lead: string;
  /** The lead while the intake demo stands beside it (SITE_CONFIG.features.intakeDemo). */
  leadIntake: string;
  /** Three points under the buttons while the intake demo is shown: what every example has in common. */
  proof: { readonly label: string; readonly items: readonly [string, string, string] };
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
    'Softlyx builds software that thinks ahead. It takes in enquiries, prepares quotes and keeps track ' +
    'of what still lives on paper notes today. That leaves more time for the work you actually want to do.',
  leadIntake:
    'Softlyx brings AI into your business, right where the paperwork piles up. It reads invoices, takes in ' +
    'enquiries and turns a voice note into a finished draft. What goes out is up to you.',
  proof: {
    label: 'What every example has in common',
    items: ['The AI reads and sorts', 'Anything unclear is marked', 'You approve'],
  },
  primary: 'Book a call',
  secondary: 'What Softlyx does for you',
  rulerLeft: 'softlyx_ / Siegburg',
  rulerRight: '50.80° N 7.21° E',
};
