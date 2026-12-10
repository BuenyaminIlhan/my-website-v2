import type { PageKey } from '../route-map';

/** Which of the three drawn icons a card shows. */
export type SolutionIcon = 'enquiries' | 'quotes' | 'knowledge';

export interface SolutionCard {
  icon: SolutionIcon;
  /** Small mono label with the card number. */
  label: string;
  title: string;
  body: string;
  example: string;
  /** Text link at the bottom of the card to the solution's own page, where it has one. */
  link?: { page: PageKey; label: string };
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
  heading: 'Three things that take the pressure off',
  exampleLabel: 'For example',
  cards: [
    {
      icon: 'enquiries',
      label: '01 Enquiries',
      title: 'No enquiry gets left behind',
      body:
        'Customers write to you through your website, in the evening, at the weekend, between two appointments. ' +
        'Your assistant replies straight away, asks the right follow-up questions and has a complete enquiry ' +
        'waiting for you in the morning. You decide in your own time who to call back.',
      example:
        'A customer asks about a bathroom renovation at 9.40 in the evening. Two minutes later they have a reply, ' +
        'and in the morning you have the measurements, the photos and their preferred date.',
      link: { page: 'anfrage-assistent', label: 'More about the enquiry assistant' },
    },
    {
      icon: 'quotes',
      label: '02 Quotes',
      title: 'Quotes out the same day',
      body:
        'You dictate the measurements into your phone or take a few photos. That becomes a draft quote in your own ' +
        'layout, with your own prices. You read it through, change whatever you like and send it off.',
      example: 'Send your quote the same day and you are often the first to reply. And the evening is yours again.',
      link: { page: 'buero-assistent', label: 'More about the office assistant' },
    },
    {
      icon: 'knowledge',
      label: '03 Knowledge',
      title: 'Knowledge that stays in the business',
      body:
        'Which tiles did the Schmitz family choose? How was the warranty handled on the last job? Your team asks, ' +
        'and the software answers from your own records.',
      example: 'Even when the colleague who knew is away on holiday.',
      link: { page: 'wissens-assistent', label: 'More about the knowledge assistant' },
    },
  ],
};
