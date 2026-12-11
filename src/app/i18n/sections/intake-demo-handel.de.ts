import type { IntakeTrade } from './intake-demo.en';

/** Einzelhandel: ein Laden für Haushaltswaren. Alle Namen und Zahlen sind erfunden. */
export const intakeHandelDe: IntakeTrade = {
  firm: 'Haushaltswaren',
  invoice: {
    file: 'Rechnung_2026-3391.pdf',
    supplier: 'Weißgut Porzellan Großhandel',
    address: 'Musterstraße 30, 53757 Sankt Augustin',
    number: '2026/3391',
    date: '02.12.2026',
    refLabel: 'Bestellung',
    ref: 'B-0417',
    lines: [
      { qty: '24 St.', item: 'Kaffeebecher weiß, 0,3 l', cents: 7440 },
      { qty: '12 St.', item: 'Frühstücksteller 21 cm', cents: 5040 },
      { qty: '6 St.', item: 'Servierschale oval', cents: 5880 },
      { qty: '4 St.', item: 'Teekanne 1,2 l, blau', cents: 5800 },
    ],
    netCents: 24160,
    vatCents: 4590,
    grossCents: 28750,
    due: '16.12.2026',
    recordId: 'WE-2026-0142',
    recordApp: 'Wareneingang',
    check: {
      label: 'Bestellung',
      value: 'B-2026-0417 vom 27.11.',
      flag: 'Menge prüfen',
      reason: 'Berechnet sind 24 Kaffeebecher, bestellt waren 18.',
    },
  },
  request: {
    when: 'Fr 20:05',
    customer: 'Kundin',
    messages: [
      'Hallo, haben Sie die blaue Teekanne aus dem Schaufenster noch? Ich hätte gern eine.',
      'Ich gebe das an den Laden weiter. Sollen wir sie bis Samstag zurücklegen, und wie erreicht man Sie?',
      'Ja, bitte. Ich komme Samstag gegen 11. Am besten per Mail. Foto anbei.',
      'Danke, notiert. Der Laden bestätigt die Reservierung morgen früh.',
    ],
    attachment: '1 Foto',
    morning: 'Sa 08:50',
    caseId: 'R-0087',
    title: 'Frau Engel',
    badge: 'Reservierung',
    rows: [
      {
        label: 'Wunsch',
        value: 'Teekanne 1,2 l, blau, 1 Stück',
        mark: { flag: 'bitte prüfen', reason: '„Aus dem Schaufenster“ als diesen Artikel gelesen. Bitte im Fenster nachsehen.' },
      },
      { label: 'Bestand', value: 'laut Kasse 2 Stück' },
      { label: 'Fotos', value: '1 Foto', file: true },
      { label: 'Abholung', value: 'Sa gegen 11 Uhr' },
      { label: 'Kontakt', value: 'per Mail' },
    ],
    approval: { state: 'Zur Freigabe', text: 'Bestätigung an Frau Engel liegt bereit.' },
  },
  note: {
    source: 'beim Gang durchs Lager, 18:10',
    duration: '0:33',
    place: 'Lager und Verkaufsraum',
    kind: 'Nachbestellung',
    id: 'NB-2026-0052',
    title: 'Nachbestellung Weißgut',
    transcript: [
      '„Becher weiß fast leer, noch sechs Stück. Blaue Teekannen nur noch eine.“',
      '„Servietten grün zwei Kartons, und die Frühstücksteller in der Ecke fehlen auch.“',
    ],
    positions: [
      { name: 'Kaffeebecher weiß, 0,3 l', qty: '24 St.', detail: 'Mindestmenge 24' },
      { name: 'Teekanne 1,2 l, blau', qty: '4 St.', detail: 'Menge in der Notiz nicht genannt', mark: { flag: 'Menge prüfen' } },
      { name: 'Servietten grün, 33 × 33 cm', qty: '2 Kart.', detail: 'Lieferant: Papeterie Nord' },
      { name: 'Frühstücksteller 21 cm', qty: '12 St.', detail: 'wie letzte Bestellung' },
    ],
    remark: 'Notiert: Mengen auf Mindestmengen gerundet.',
  },
};
