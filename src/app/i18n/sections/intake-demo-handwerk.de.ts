import type { IntakeTrade } from './intake-demo.en';

/** Handwerk: ein Betrieb für Sanitär und Heizung. Alle Namen und Zahlen sind erfunden. */
export const intakeHandwerkDe: IntakeTrade = {
  firm: 'Sanitär und Heizung',
  invoice: {
    file: 'RE-2026-04817_Kranich.pdf',
    supplier: 'Kranich Sanitärhandel GmbH',
    address: 'Musterstraße 12, 53721 Siegburg',
    number: 'RE-2026-04817',
    date: '03.12.2026',
    refLabel: 'Ihr Zeichen',
    ref: 'BV Lindenstr.',
    lines: [
      { qty: '12 m', item: 'Kupferrohr 22 × 1,0 mm', cents: 11280 },
      { qty: '4 St.', item: 'Pressbogen 90°, 22 mm', cents: 2740 },
      { qty: '2 St.', item: 'Eckventil ½ Zoll', cents: 2380 },
      { qty: '1 St.', item: 'Waschtischarmatur Einhebel', cents: 14800 },
    ],
    netCents: 31200,
    vatCents: 5928,
    grossCents: 37128,
    due: '17.12.2026',
    recordId: 'ER-2026-0193',
    recordApp: 'Eingangsrechnung',
    check: {
      label: 'Baustelle',
      value: 'Lindenstraße 8, Troisdorf',
      flag: 'bitte prüfen',
      reason: 'Auf der Rechnung steht nur „BV Lindenstr.“. Lindenstraße 21 in Siegburg käme auch in Frage.',
    },
  },
  request: {
    when: 'Di 21:47',
    customer: 'Kundin',
    messages: [
      'Hallo, unser Wasserhahn in der Küche tropft seit gestern. Können Sie sich das ansehen?',
      'Gern. Wo ist das, haben Sie ein Foto, und wann erreicht man Sie morgen?',
      'Siegburg, Ringstraße. Foto anbei, ab 8 Uhr am Handy.',
      'Danke, alles notiert. Der Betrieb meldet sich morgen früh.',
    ],
    attachment: '1 Foto',
    morning: 'Mi 07:30',
    caseId: 'A-0312',
    title: 'Frau Wolters',
    badge: 'vollständig',
    rows: [
      { label: 'Anliegen', value: 'Küchenarmatur tropft seit gestern' },
      {
        label: 'Ort',
        value: 'Siegburg, Ringstraße',
        mark: { flag: 'bitte prüfen', reason: 'Die Hausnummer fehlt noch. Beim Rückruf erfragen.' },
      },
      { label: 'Fotos', value: '1 Foto', file: true },
      { label: 'Rückruf', value: 'Mi ab 8 Uhr, Handy' },
      { label: 'Dringlichkeit', value: 'Normal, tropft nur' },
    ],
    approval: { state: 'Zur Freigabe', text: 'Antwort an Frau Wolters liegt bereit.' },
  },
  note: {
    source: 'von der Baustelle, 14:32',
    duration: '0:41',
    place: 'Badumbau Obergeschoss, Hennef',
    kind: 'Angebot',
    id: 'AN-2026-0088',
    title: 'Badumbau OG, Hennef',
    transcript: [
      '„Bad oben: Wanne raus, bodengleiche Dusche rein, neunzig mal hundertzwanzig.“',
      '„Duschwand fliesen bis unter die Decke, so neun Quadrat. WC bleibt, neues Waschbecken, sechziger.“',
    ],
    positions: [
      { name: 'Badewanne ausbauen und entsorgen', qty: '1 psch.', price: true },
      { name: 'Bodengleiche Dusche 90 × 120 cm', qty: '1 St.', price: true },
      { name: 'Wandfliesen Duschbereich bis Decke', qty: 'ca. 9 m²', price: true, mark: { flag: 'bitte nachmessen' } },
      { name: 'Waschtisch 60 cm, liefern und montieren', qty: '1 St.', price: true },
    ],
    remark: 'Notiert: WC bleibt, kommt nicht ins Angebot.',
  },
};
