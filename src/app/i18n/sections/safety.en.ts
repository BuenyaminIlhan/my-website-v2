/** Which of the three drawn icons a statement shows. */
export type SafetyIcon = 'approval' | 'documented' | 'labelled';

export interface SafetyStatement {
  icon: SafetyIcon;
  title: string;
  body: string;
}

/** Texts of the safety section. Both languages share this shape. */
export interface SafetyText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  /** The paragraph under the heading: the one place that names the technology. */
  closing: string;
  statements: readonly SafetyStatement[];
}

export const safetyEn: SafetyText = {
  eyebrowNumber: '05',
  eyebrow: 'Security',
  heading: 'Your data, your decision',
  closing:
    'And the technology behind it? ' +
    'In many of these solutions, artificial intelligence does part of the work. ' +
    'It reads, sorts and writes a first draft. It decides nothing.',
  statements: [
    {
      icon: 'approval',
      title: 'No commitment without your say-so',
      body:
        'The software may answer everyday questions itself. Quotes, prices, promises and orders only go out once ' +
        'you approve them.',
    },
    {
      icon: 'documented',
      title: 'Everything in writing',
      body:
        'You get it documented: what is stored, who has access and how you can take your data with you.',
    },
    {
      icon: 'labelled',
      title: 'Honestly labelled',
      body:
        'Where an AI replies, it says so. ' +
        'Your customers always know where they stand.',
    },
  ],
};
