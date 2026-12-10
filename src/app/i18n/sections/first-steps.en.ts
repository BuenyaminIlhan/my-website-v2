import type { PageKey } from '../route-map';

export interface FirstStep {
  /** Two-digit step number, shown in the small amber label. */
  number: string;
  title: string;
  /** Small mono line under the title. */
  sub: string;
  body: string;
  /** Text link under the step to a page that explains it, where one exists. */
  link?: { page: PageKey; label: string };
}

/** Texts of the "first steps" section. Both languages share this shape. */
export interface FirstStepsText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  steps: readonly FirstStep[];
}

export const firstStepsEn: FirstStepsText = {
  eyebrowNumber: '04',
  eyebrow: 'Getting started',
  heading: 'How we get started',
  steps: [
    {
      number: '01',
      title: 'One day at your business',
      sub: 'The digital check',
      body:
        'I come to your business, watch and ask questions. Afterwards you have it in writing: where time is lost, ' +
        'what is worth fixing and what it will cost.',
      link: { page: 'digital-check', label: 'More about the digital check' },
    },
    {
      number: '02',
      title: 'One thing, one fixed price',
      sub: 'Usually two to four weeks',
      body:
        'We begin with the routine that costs you the most time. You get a fixed price and a fixed date. Anything ' +
        'that is not included is spelled out just as clearly in the quote.',
    },
    {
      number: '03',
      title: 'It is up and running, and I stay on hand',
      sub: 'Operation and upkeep, monthly',
      body:
        'Once it is live, I look after operation, updates and improvements. Every quarter you can see in ' +
        'figures what it has done for you.',
    },
  ],
};
