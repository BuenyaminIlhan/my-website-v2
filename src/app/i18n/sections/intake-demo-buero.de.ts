import type { IntakeTrade } from './intake-demo.en';

/** Büro und Dienstleistung: eine kleine Agentur. Alle Namen und Zahlen sind erfunden. */
export const intakeBueroDe: IntakeTrade = {
  firm: 'Agentur',
  invoice: {
    file: 'Rechnung_D-26-0561.pdf',
    supplier: 'Druckhaus Seidel GmbH',
    address: 'Musterweg 9, 53113 Bonn',
    number: 'D-26-0561',
    date: '04.12.2026',
    refLabel: 'Ihr Zeichen',
    ref: 'Flyer Sonnenhof',
    lines: [
      { qty: '500 St.', item: 'Flyer DIN lang, 4/4-farbig', cents: 8900 },
      { qty: '250 St.', item: 'Visitenkarten, matt', cents: 3900 },
      { qty: '1 St.', item: 'Datencheck', cents: 1500 },
      { qty: '1 St.', item: 'Versand', cents: 690 },
    ],
    netCents: 14990,
    vatCents: 2848,
    grossCents: 17838,
    due: '18.12.2026',
    recordId: 'ER-2026-0208',
    recordApp: 'Eingangsrechnung',
    check: {
      label: 'Projekt',
      value: 'P-031, Sonnenhof Hofladen',
      flag: 'bitte prüfen',
      reason: 'Auf der Rechnung steht nur „Flyer Sonnenhof“. Das Projekt P-034 Sonnenhof Ferienwohnungen käme auch in Frage.',
    },
  },
  request: {
    when: 'Mo 18:20',
    customer: 'Kundin',
    messages: [
      'Guten Tag, wir brauchen neue Flyer für unser Café, fertig bis Ende Januar. Haben Sie Zeit?',
      'Gern. Wie viele Stück ungefähr, gibt es schon ein Logo, und wann passt ein kurzes Gespräch?',
      'Etwa 1.000 Stück, das Logo hängt an. Gespräch gern Dienstagvormittag.',
      'Danke, notiert. Sie bekommen morgen einen Terminvorschlag.',
    ],
    attachment: '1 Datei',
    morning: 'Di 08:10',
    caseId: 'A-0144',
    title: 'Café Lindgrün',
    badge: 'vorbereitet',
    rows: [
      { label: 'Anliegen', value: 'Flyer für ein Café, ca. 1.000 Stück' },
      {
        label: 'Termin',
        value: 'Wunsch Di vormittags',
        mark: { flag: 'bitte prüfen', reason: 'Gelesen als heute. Der Dienstag danach käme auch in Frage.' },
      },
      { label: 'Unterlagen', value: '1 Datei', file: true },
      { label: 'Frist', value: 'Ende Januar' },
      { label: 'Kontakt', value: 'per Mail' },
    ],
    approval: { state: 'Zur Freigabe', text: 'Terminvorschlag Di 10 Uhr liegt bereit.' },
  },
  note: {
    source: 'nach dem Gespräch, 11:15',
    duration: '0:52',
    place: 'Gespräch Café Lindgrün',
    kind: 'Protokoll',
    id: 'PR-2026-014',
    title: 'Gespräch Café Lindgrün',
    transcript: [
      '„Café Lindgrün: Flyer tausend Stück, Logo bleibt, Fotos macht die Inhaberin selbst.“',
      '„Entwurf bis zum zwanzigsten Januar, Druck Ende Januar. Angebot schicke ich bis Freitag.“',
    ],
    positions: [
      { name: 'Angebot schicken', qty: 'bis Fr', detail: 'zuständig: Sie' },
      { name: 'Fotos bei der Inhaberin anfragen', qty: 'offen', detail: 'zuständig: Sie' },
      { name: 'Entwurf Flyer', qty: 'bis 20.01.', detail: 'zuständig: Grafik' },
      { name: 'Druck beauftragen', qty: 'bis 31.01.', detail: '„Ende Januar“ als 31.01. gelesen', mark: { flag: 'Datum prüfen' } },
    ],
    remark: 'Notiert: Logo bleibt unverändert.',
  },
};
