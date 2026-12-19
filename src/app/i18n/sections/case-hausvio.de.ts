/** Texts of the case study page about hausvio (concept of 2026-12-19, section 5). */
export interface CaseText {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  lead: string;
  start: { heading: string; body: string };
  solution: { heading: string; items: readonly string[] };
  tech: { heading: string; body: string };
  /** Only figures that are proven. */
  facts: { heading: string; items: readonly { label: string; value: string }[] };
  visit: string;
  cta: { heading: string; button: string };
  /** Address of the product, an ordinary link. */
  url: string;
}

export const caseHausvioDe: CaseText = {
  metaTitle: 'Fallstudie hausvio: Software vom Entwurf bis zum Betrieb',
  metaDescription:
    'hausvio ist eine Hausverwaltungs-Software für Selbstverwalter, von Softlyx gebaut: vom ersten Entwurf bis zum laufenden Betrieb mit Bezahlung.',
  eyebrow: 'Fallstudie',
  h1: 'hausvio: Von der ersten Skizze zum laufenden Betrieb',
  lead: 'So baue ich auch Ihre Software: vom ersten Entwurf bis zum laufenden Betrieb mit Bezahlung.',
  start: {
    heading: 'Ausgangslage',
    body:
      'Wer sein Haus als Eigentümergemeinschaft selbst verwaltet, rechnet heute oft mit Excel: Hausgeld, Umlage, ' +
      'Wasserzähler, Jahresabrechnung. Das ist fehleranfällig und kostet jedes Jahr Abende.',
  },
  solution: {
    heading: 'Die Lösung',
    items: [
      'Hausgeld und Umlage nach Schlüssel',
      'Wasserzähler und Verbräuche',
      'Jahresabrechnung als PDF',
      'Eigentümer-Portal',
      'Wirtschaftsplan',
      'Kontoauszug-Import',
      'Versammlung und Beschlüsse',
      'Zahlung per Karte und SEPA',
    ],
  },
  tech: {
    heading: 'Die Technik, einfach erklärt',
    body:
      'hausvio läuft im Browser, ohne Installation. Die Daten liegen verschlüsselt auf Servern in Europa, Sicherungen ' +
      'laufen automatisch, und Änderungen werden geprüft, bevor sie live gehen. Genau so betreue ich auch Software für Ihren Betrieb.',
  },
  facts: {
    heading: 'Messbar',
    items: [{ label: 'Lighthouse-Wert', value: '96 von 100' }],
  },
  visit: 'hausvio ansehen',
  cta: { heading: 'Sie brauchen auch eine Software, die zu Ihrem Alltag passt?', button: 'Digital-Check anfragen' },
  url: 'https://hausvio.de/',
};
