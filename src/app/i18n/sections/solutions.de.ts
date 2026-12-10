import type { SolutionsText } from './solutions.en';

export const solutionsDe: SolutionsText = {
  eyebrowNumber: '02',
  eyebrow: 'Lösungen',
  heading: 'Drei Dinge, die Ihnen den Rücken freihalten',
  exampleLabel: 'Zum Beispiel',
  cards: [
    {
      icon: 'enquiries',
      label: '01 Anfragen',
      title: 'Keine Anfrage bleibt liegen',
      body:
        'Kunden schreiben Ihnen über die Website, abends, am Wochenende, zwischen zwei Terminen. Ihr Assistent ' +
        'antwortet sofort, stellt die richtigen Rückfragen und legt Ihnen morgens eine vollständige Anfrage hin. Sie ' +
        'entscheiden in Ruhe, wen Sie zurückrufen.',
      example:
        'Ein Kunde fragt um 21:40 Uhr nach einer Badsanierung. Zwei Minuten später hat er eine Antwort, und Sie haben ' +
        'am Morgen Maße, Fotos und Wunschtermin.',
      link: { page: 'anfrage-assistent', label: 'Mehr zum Anfrage-Assistenten' },
    },
    {
      icon: 'quotes',
      label: '02 Angebote',
      title: 'Angebote noch am selben Tag',
      body:
        'Sie sprechen das Aufmaß ins Handy oder machen ein paar Fotos. Daraus entsteht ein Angebotsentwurf in Ihrem ' +
        'Layout, mit Ihren Preisen. Sie lesen drüber, ändern, was Sie ändern wollen, und schicken ab.',
      example: 'Wer sein Angebot am selben Tag schickt, ist oft der Erste. Und der Abend gehört wieder Ihnen.',
      link: { page: 'buero-assistent', label: 'Mehr zum Büro-Assistenten' },
    },
    {
      icon: 'knowledge',
      label: '03 Wissen',
      title: 'Wissen, das im Betrieb bleibt',
      body:
        'Welche Fliese lag bei Familie Schmitz? Wie war das mit der Gewährleistung beim letzten Auftrag? Ihr Team ' +
        'fragt, die Software antwortet aus Ihren eigenen Unterlagen.',
      example: 'Auch dann, wenn der Kollege, der es wusste, gerade im Urlaub ist.',
      link: { page: 'wissens-assistent', label: 'Mehr zum Wissens-Assistenten' },
    },
  ],
};
