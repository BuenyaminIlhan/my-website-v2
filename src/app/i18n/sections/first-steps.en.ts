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
  /**
   * What the free first call (step 01, title and sub line from first-call.*.ts) says on
   * the home page. Every sub-page writes its own.
   */
  firstCallBody: string;
  /**
   * The steps after the first call: digital check, one thing at a fixed price, running
   * it. The sub-pages take them too; whoever shows them puts the call in front and
   * numbers them on from 02 (afterFirstCall), whatever `number` says here.
   */
  steps: readonly FirstStep[];
}

export const firstStepsEn: FirstStepsText = {
  eyebrowNumber: '04',
  eyebrow: 'Getting started',
  heading: 'How we get started',
  firstCallBody:
    'You tell me what costs you and your team the most time. I tell you honestly whether software can help with ' +
    'that and what we would start with.',
  steps: [
    {
      number: '01',
      title: 'One day at your business',
      sub: 'The digital check',
      body:
        'Mostly we meet in a live video call, at your business if you prefer. I watch and ask questions. ' +
        'Afterwards you have it in writing: where time is lost, ' +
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
