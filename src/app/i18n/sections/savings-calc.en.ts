/** Texts of the savings example. Both languages share this shape. */
export interface SavingsCalcText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  lead: string;
  /** Locale of the number formats, for Intl. */
  locale: string;
  hoursLabel: string;
  /** Short unit beside the hours value, for example "Std.". */
  hoursUnit: string;
  /** Spoken value of the hours slider; {value} is the number. */
  hoursSpoken: string;
  rateLabel: string;
  /** Spoken value of the cost slider; {value} is the number. */
  rateSpoken: string;
  savedHoursLabel: string;
  perMonthLabel: string;
  perYearLabel: string;
  estimate: string;
  /** Sentence for assistive technology; {hours}, {month} and {year} are the final figures. */
  summary: string;
}

export const savingsCalcEn: SavingsCalcText = {
  eyebrowNumber: '03',
  eyebrow: 'Worked example',
  heading: 'What this could save you each month',
  lead:
    'Set the sliders to roughly how things look at your business. The sum assumes that a third of this work ' +
    'disappears. We measure your real figure in the digital check.',
  locale: 'en-GB',
  hoursLabel: 'Hours a week spent on quotes, callbacks and searching',
  hoursUnit: 'hrs',
  hoursSpoken: '{value} hours a week',
  rateLabel: 'What does an hour in the office cost you?',
  rateSpoken: '{value} euros an hour',
  savedHoursLabel: 'hours saved a month',
  perMonthLabel: 'a month',
  perYearLabel: 'a year',
  estimate: 'This is an estimate based on your two answers, not a quote.',
  summary: 'That is about {hours} hours saved a month, worth {month} a month and {year} a year.',
};
