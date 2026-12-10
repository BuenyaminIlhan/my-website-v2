import type { CheckAssistantText } from './check-assistant.en';

export const checkAssistantDe: CheckAssistantText = {
  badge: 'Beispiel',
  heading: 'Ein Assistent zum Ausprobieren',
  lead: 'Das ist der Assistent des Beispielbetriebs. Fragen Sie ihn, was Kunden fragen würden.',
  greeting: 'Guten Tag. Wobei kann ich helfen?',
  labels: { visitor: 'Sie', assistant: 'Assistent', log: 'Gespräch mit dem Beispiel-Assistenten' },
  questions: [
    {
      id: 'bathroom',
      question: 'Machen Sie auch Bäder in Hennef?',
      answer:
        'Ja, Hennef gehört zum Einzugsgebiet. Damit das Büro Ihnen gleich ein passendes Angebot machen kann: Wie groß ist das Bad ungefähr, und haben Sie Fotos zur Hand?',
    },
    {
      id: 'heating',
      question: 'Was kostet eine neue Heizung?',
      answer:
        'Das hängt von Haus und Heizungsart ab, eine Zahl wäre hier geraten. Nennen Sie mir Baujahr und Wohnfläche, dann meldet sich der Betrieb mit einer konkreten Einschätzung.',
    },
    {
      id: 'leak',
      question: 'Bei mir tropft es, was jetzt?',
      answer:
        'Drehen Sie bitte zuerst den Haupthahn zu. Den Notdienst erreichen Sie unter der Nummer auf der Website. Ich gebe Ihre Meldung gleichzeitig ans Büro weiter.',
    },
  ],
  panelTitle: 'Das weiß der Assistent',
  groups: [
    { title: 'Leistungen', items: ['Bad', 'Heizung', 'Notdienst'] },
    { title: 'Einzugsgebiet', items: ['Siegburg', 'Troisdorf', 'Hennef'] },
  ],
  panelFoot: 'Angaben des Beispielbetriebs',
};
