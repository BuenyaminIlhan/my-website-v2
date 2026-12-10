/** Which of the three line drawings a card shows. */
export type SoftwareDrawing = 'webapp' | 'mobile' | 'website';

export interface SoftwareCard {
  drawing: SoftwareDrawing;
  title: string;
  body: string;
}

/** Texts of the software and apps section. Both languages share this shape. */
export interface SoftwareText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  cards: readonly SoftwareCard[];
  /** Text link under the cards to the page about software and apps. */
  link: string;
}

export const softwareEn: SoftwareText = {
  eyebrowNumber: '06',
  eyebrow: 'Software & apps',
  heading: 'If the right tool does not exist, Softlyx builds it.',
  cards: [
    {
      drawing: 'webapp',
      title: 'Web apps',
      body: 'For jobs that currently live in spreadsheets, on scraps of paper or in WhatsApp.',
    },
    {
      drawing: 'mobile',
      title: 'Apps for iPhone and Android',
      body: 'For anyone who works on the move: measurements, photos and signatures right there with the customer.',
    },
    {
      drawing: 'website',
      title: 'Websites',
      body: 'Fast, easy to find on Google and built so that visitors turn into enquiries.',
    },
  ],
  link: 'More about software and apps',
};
