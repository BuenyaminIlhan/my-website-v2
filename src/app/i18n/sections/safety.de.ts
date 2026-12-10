import type { SafetyText } from './safety.en';

export const safetyDe: SafetyText = {
  eyebrowNumber: '05',
  eyebrow: 'Sicherheit',
  heading: 'Ihre Daten, Ihre Entscheidung',
  closing:
    'Und die Technik dahinter? ' +
    'In vielen dieser Lösungen arbeitet künstliche Intelligenz. ' +
    'Sie liest, sortiert und formuliert vor. Entscheiden tut sie nichts.',
  statements: [
    {
      icon: 'approval',
      title: 'Nichts geht ohne Ihr Okay raus',
      body: 'Die Software bereitet vor. Abschicken, zusagen, bestellen: Das bleibt bei Ihnen.',
    },
    {
      icon: 'documented',
      title: 'Alles schriftlich',
      body:
        'Sie bekommen dokumentiert, was gespeichert wird, wer Zugriff hat und wie Sie Ihre Daten wieder mitnehmen.',
    },
    {
      icon: 'labelled',
      title: 'Ehrlich gekennzeichnet',
      body:
        'Wo eine KI antwortet, steht das auch da. ' +
        'Ihre Kunden wissen immer, woran sie sind.',
    },
  ],
};
