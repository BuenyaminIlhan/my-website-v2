import type { ReferencesPageText } from '../../references-page/references-page';

export const referencesPageDe: ReferencesPageText = {
  name: 'Referenzen',
  metaTitle: 'Referenzen: Zephir und HausVio | Softlyx',
  metaDescription:
    'Zwei Projekte, die täglich im Einsatz sind: eine Angebots-App für einen Badsanierer und eine Software für ' +
    'Hausverwaltungen.',
  head: {
    eyebrow: 'Referenzen',
    title: 'Software, die täglich im Einsatz ist',
    lead:
      'Zwei Projekte, die heute im Alltag laufen: eine Angebots-App für einen Badsanierer und eine Software für ' +
      'Hausverwaltungen. Hier lesen Sie, wofür sie gedacht sind und was ich dafür gebaut habe.',
  },
  actions: {
    primary: 'Gespräch vereinbaren',
    secondary: 'Per WhatsApp schreiben',
    whatsappMessage: 'Hallo, ich habe Ihre Referenzen gesehen und möchte gern mit Ihnen sprechen.',
  },
  projects: {
    eyebrowNumber: '01',
    eyebrow: 'Projekte',
    heading: 'Das habe ich gebaut',
    lead:
      'Beide Projekte sind im Einsatz, nicht in einer Vorführung. Die Bilder zeigen die Oberfläche auf Laptop, ' +
      'Tablet und Smartphone.',
    items: [
      {
        id: 'zephir',
        name: 'Zephir',
        kind: 'Angebots-App für einen Badsanierer',
        facts: [
          { label: 'Was es ist', text: 'Eine App, mit der Angebote direkt beim Kunden vor Ort entstehen.' },
          { label: 'Für wen', text: 'Für einen Badumbau-Betrieb. Ich habe sie als Kundenprojekt entwickelt.' },
          {
            label: 'Was es löst',
            text:
              'Das Angebot wird vor Ort erstellt, mit Fotos dokumentiert und sofort digital unterschrieben. Vom ' +
              'Aufmaß bis zur Unterschrift reicht ein einziger Termin.',
          },
          {
            label: 'Was ich gebaut habe',
            text: 'Die ganze App. Sie läuft auf Desktop, Tablet und Smartphone und ist täglich im Einsatz.',
          },
        ],
        note: 'Die Namen und Zahlen in den Bildern sind erfunden.',
        alt: {
          laptop:
            'Startübersicht von Zephir auf dem Laptop: Umsatz, Kundenzahlen und eine Übersicht der Vorgänge nach Status.',
          tablet:
            'Zephir auf dem Tablet: die Maske zum Erstellen eines Angebots mit Positionen, Fotos und zwei Feldern ' +
            'für die Unterschriften von Kunde und Firma.',
          phone: 'Startübersicht von Zephir auf dem Smartphone.',
        },
      },
      {
        id: 'hausvio',
        name: 'HausVio',
        kind: 'Software für Hausverwaltungen',
        facts: [
          { label: 'Was es ist', text: 'Eine komplette Software für die Hausverwaltung, die live im Einsatz ist.' },
          { label: 'Für wen', text: 'Für die Verwaltung von Wohnungseigentümergemeinschaften.' },
          {
            label: 'Was es löst',
            text:
              'Die Jahresabrechnung entsteht auf Knopfdruck. Einnahmen und Ausgaben werden verwaltet, die Kosten ' +
              'über Umlageschlüssel verteilt.',
          },
          {
            label: 'Was ich gebaut habe',
            text:
              'Alles, von Konzept und Design über die Entwicklung bis zu Hosting und Betrieb. Die Software läuft ' +
              'auf Desktop, Tablet und Smartphone.',
          },
        ],
        note: 'Die Bilder zeigen Beispieldaten.',
        alt: {
          laptop:
            'Startseite von HausVio auf dem Laptop: links das Menü mit Häusern, Wohnungen, Einnahmen, Ausgaben und ' +
            'Jahresabrechnung, rechts Kennzahlen und Schnellzugriffe.',
          tablet: 'Die Startseite von HausVio auf dem Tablet, mit Kennzahlen und Schnellzugriffen.',
          phone: 'Die Startseite von HausVio auf dem Smartphone, mit Kennzahlen und Schnellzugriffen.',
        },
      },
    ],
  },
  reviews: {
    eyebrow: 'Google-Bewertungen',
    heading: 'Bewertungen',
    lead:
      'Ehrliches Feedback ist mir wichtiger als eine hübsche Zahl. Schreiben Sie, wie die Zusammenarbeit wirklich war.',
    empty: 'Noch keine Bewertungen. Werden Sie die erste Stimme.',
    cta: 'Auf Google bewerten',
  },
  contact: {
    eyebrowNumber: '02',
    eyebrow: 'Kontakt',
    heading: 'Was soll bei Ihnen laufen?',
    lead:
      'Erzählen Sie mir in dreißig Minuten, kostenlos, wo es bei Ihnen hakt. Danach wissen Sie, ob und wie ich ' +
      'Ihnen helfen kann.',
  },
};
