/** Which of the three drawn icons a card shows. */
export type SolutionIcon = 'enquiries' | 'quotes' | 'knowledge';

export interface SolutionCard {
  icon: SolutionIcon;
  /** Small mono label with the card number. */
  label: string;
  title: string;
  body: string;
  example: string;
}

/** Texts of the solutions section. Both languages share this shape. */
export interface SolutionsText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  /** Small caption above the example block of every card. */
  exampleLabel: string;
  cards: readonly SolutionCard[];
}

export const solutionsEn: SolutionsText = {
  eyebrowNumber: '02',
  eyebrow: 'Solutions',
  heading: 'Three things that keep your back free',
  exampleLabel: 'For example',
  cards: [
    {
      icon: 'enquiries',
      label: '01 Enquiries',
      title: 'No enquiry gets left behind',
      body:
        'Customers write in the evening, at the weekend, between two appointments. Your assistant answers straight away, ' +
        'asks the right follow-up questions and leaves you a complete enquiry in the morning. You decide in peace ' +
        'whom to call back.',
      example:
        'A customer asks about a bathroom renovation at 9:40 pm. Two minutes later they have an answer, and in the ' +
        'morning you have the measurements, photos and the date they want.',
    },
    {
      icon: 'quotes',
      label: '02 Quotes',
      title: 'Quotes on the same day',
      body:
        'You speak the measurements into your phone or take a few photos. From that comes a draft quote in your own ' +
        'layout, with your own rates. You read it through, change what you want to change and send it off.',
      example: 'Whoever sends their quote on the same day is often the first in. And the evening is yours again.',
    },
    {
      icon: 'knowledge',
      label: '03 Knowledge',
      title: 'Knowledge that stays in the business',
      body:
        'Which tiles did the Schmitz family get? What was the arrangement on the warranty for the last job? Your team ' +
        'asks, and the software answers from your own documents.',
      example: 'Even when the colleague who knew is on holiday.',
    },
  ],
};
