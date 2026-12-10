/** Texts of the "who is behind it" section. Both languages share this shape. */
export interface AboutText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  /** Alternative text of the portrait. Must never name the owner. */
  portraitAlt: string;
  /** The two small labels under the portrait (decorative, hidden from assistive tech). */
  captions: readonly [string, string];
  paragraphs: readonly [string, string];
}

export const aboutEn: AboutText = {
  eyebrowNumber: '07',
  eyebrow: 'Who is behind Softlyx',
  heading: 'When you call, I pick up the phone.',
  portraitAlt: 'Portrait of the owner of Softlyx',
  captions: ['Siegburg', 'Rhein-Sieg district'],
  paragraphs: [
    'Softlyx is not a big company and is not meant to become one. ' +
      'I am a software developer from Siegburg and I look after every project myself, ' +
      'from the first conversation to ongoing maintenance.',
    'That is why I take on only a few businesses at a time. ' +
      'In return, it does not take long before I know your business almost as well as you do.',
  ],
};
