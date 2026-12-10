import type { IntakeTrade } from './intake-demo.en';

/** Kurier und Transport: ein Kurierdienst. Alle Namen und Zahlen sind erfunden; das Kennzeichen ist ein Platzhalter. */
export const intakeKurierDe: IntakeTrade = {
  firm: 'Kurierdienst',
  invoice: {
    file: 'Werkstattrechnung_7731.pdf',
    supplier: 'Autoservice Ahorn GmbH',
    address: 'Musterring 5, 53842 Troisdorf',
    number: 'WR-7731',
    date: '05.12.2026',
    refLabel: 'Kennzeichen',
    ref: 'SU-XY 12',
    lines: [
      { qty: '1 St.', item: 'Inspektion nach Herstellervorgabe', cents: 18900 },
      { qty: '6,5 l', item: 'Motoröl 5W-30', cents: 7150 },
      { qty: '1 St.', item: 'Ölfilter', cents: 1490 },
      { qty: '1 Satz', item: 'Wischerblätter vorne', cents: 2480 },
    ],
    netCents: 30020,
    vatCents: 5704,
    grossCents: 35724,
    due: '19.12.2026',
    recordId: 'ER-2026-0211',
    recordApp: 'Fahrzeugkosten',
    check: {
      label: 'Fahrzeug',
      value: 'SU-XY 123, Transporter',
      flag: 'bitte prüfen',
      reason: 'Auf der Rechnung steht nur „SU-XY 12“. Das Fahrzeug SU-XY 128 käme auch in Frage.',
    },
  },
  request: {
    when: 'Do 19:40',
    customer: 'Kunde',
    messages: [
      'Guten Abend, morgen müssten zwei Paletten von Troisdorf nach Köln. Geht das noch?',
      'Das klären wir. Wie schwer sind die Paletten, wohin genau, und bis wann müssen sie dort sein?',
      'Je rund 300 kg, Europaletten. Nach Köln-Porz, bis 12 Uhr. Foto anbei.',
      'Danke, alles notiert. Die Disposition bestätigt morgen früh.',
    ],
    attachment: '1 Foto',
    morning: 'Fr 06:45',
    caseId: 'T-0418',
    title: 'Lindner Werkzeuge',
    badge: 'vollständig',
    rows: [
      { label: 'Auftrag', value: '2 Europaletten, je ca. 300 kg' },
      {
        label: 'Abholung',
        value: 'Troisdorf, ab 8 Uhr',
        mark: { flag: 'bitte prüfen', reason: 'Eine Abholzeit hat der Kunde nicht genannt. 8 Uhr ist angenommen.' },
      },
      { label: 'Ziel', value: 'Köln-Porz' },
      { label: 'Fotos', value: '1 Foto', file: true },
      { label: 'Zeitfenster', value: 'Fr bis 12 Uhr' },
    ],
    approval: { state: 'Zur Bestätigung', text: 'Zusage an Lindner liegt bereit.' },
  },
  note: {
    source: 'nach der Zustellung, 10:42',
    duration: '0:28',
    place: 'Tour 3, Köln-Porz',
    kind: 'Zustellnachweis',
    id: 'ZN-2026-1187',
    title: 'Zustellung Köln-Porz',
    transcript: [
      '„Porz ist erledigt, zwei Paletten, Herr Brandt hat um zehn Uhr vierzig unterschrieben.“',
      '„Eine Palette außen leicht eingedrückt, Ware laut Empfänger in Ordnung. Foto ist gemacht.“',
    ],
    positions: [
      { name: 'Zugestellt in Köln-Porz', qty: '10:40' },
      { name: 'Paletten übergeben', qty: '2 von 2' },
      { name: 'Empfang quittiert', qty: 'H. Brandt' },
      {
        name: 'Palette außen beschädigt, Ware in Ordnung',
        qty: '1 Pal.',
        detail: 'Foto: 1 Bild vom Fahrer',
        mark: { flag: 'bitte prüfen' },
      },
    ],
    remark: 'Notiert: Schaden nur an der Verpackung.',
  },
};
