import type { CheckResultText } from './check-result.en';

export const checkResultDe: CheckResultText = {
  note: 'Beispiel für einen Sanitärbetrieb.',
  gaugesLabel: 'Werte des Beispiels',
  scores: {
    mobile: 'Tempo auf dem Handy',
    desktop: 'Tempo am Rechner',
    google: 'Auffindbarkeit bei Google',
  },
  verdicts: { good: 'gut', fair: 'ausbaufähig', weak: 'schwach' },
  valueSuffix: ' von 100',
  findingsHeading: 'Das ist aufgefallen',
  findingsLabel: 'Auffälligkeiten des Beispiels',
  tipLead: 'Das hilft:',
  findings: [
    {
      topic: 'Tempo',
      finding: 'Auf dem Handy braucht die Startseite gut sechs Sekunden. Viele Besucher sind dann schon wieder weg.',
      tip: 'Das große Titelbild verkleinern. Allein das spart etwa zwei Sekunden.',
    },
    {
      topic: 'Google',
      finding:
        'Fünf Seiten haben keine Kurzbeschreibung für Google. Dort entscheidet Google selbst, was in den Suchergebnissen steht.',
      tip: 'Je Seite zwei Sätze schreiben: was Sie anbieten und wo.',
    },
    {
      topic: 'Anfragen',
      finding: 'Das Kontaktformular fragt nicht nach Fotos oder Maßen.',
      tip: 'Zwei Felder ergänzen. Dann müssen Sie für ein Angebot nicht mehr nachfragen.',
    },
    {
      topic: 'Erreichbarkeit',
      finding: 'Wer abends schreibt statt anruft, bekommt bis zum nächsten Morgen keine Antwort.',
      tip: 'Ein Assistent, der sofort antwortet und die Anfrage vollständig aufnimmt.',
    },
  ],
};
