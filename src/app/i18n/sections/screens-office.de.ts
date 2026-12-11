import type { ScreensOfficeText } from './screens-office.en';

/**
 * Block „So sieht das bei Ihnen aus“ der Seite Büro-Assistent: zwei Stücke Schreibarbeit
 * bei Haustechnik Muster, dem erfundenen Betrieb für Sanitär und Heizung aus dem
 * Kopfbereich. Sprachnotiz, Angebotsnummer, Lieferant und Baustelle sind die aus dem
 * Kopfbereich. Der Lieferschein ist eine spätere Lieferung als die Rechnung dort, deshalb
 * mit anderem Material. Alle Namen und Zahlen sind erfunden; Beträge stehen in ganzen Cent.
 */
export const screensOfficeDe: ScreensOfficeText = {
  heading: 'Aus Notiz und Foto wird Schreibarbeit, die schon vorbereitet ist',
  lead:
    'Zwei Abläufe aus einem Beispielbetrieb. Aus einer Sprachnotiz macht die KI ein Angebot im eigenen Briefkopf, ' +
    'aus dem Foto vom Lieferschein eine Buchung auf den richtigen Auftrag. Die KI bereitet vor, Sie geben frei.',
  windowLabel:
    'Beispielbild, der Rechner im Büro: Aus einer Sprachnotiz von unterwegs ist ein Angebot im Briefkopf von ' +
    'Haustechnik Muster entstanden, mit vier Positionen und Preisen aus der eigenen Preisliste. Es ist ein Entwurf und wartet auf Freigabe.',
  phoneLabel:
    'Beispielbild, ein Handy auf der Baustelle: Ein Lieferschein ist fotografiert, vier Positionen sind erkannt und bereit ' +
    'zum Buchen auf den Auftrag Lindenstraße 8, Troisdorf. Eine handschriftliche Zeile ist nicht sicher lesbar und zum Prüfen markiert.',
  window: {
    title: 'Angebote',
    context: 'Haustechnik Muster',
    time: 'Mi 09.12., 16:05',
    memo: {
      heading: 'Aus der Sprachnotiz',
      duration: '0:41',
      transcript:
        '„Bad oben: Wanne raus, bodengleiche Dusche rein, neunzig mal hundertzwanzig. Duschwand fliesen bis unter die ' +
        'Decke, so neun Quadrat. WC bleibt, neues Waschbecken, sechziger.“',
      steps: ['Mitschrift erstellt, 14:33', '4 Positionen aus Ihrem Leistungskatalog', 'Preise aus Preisliste 2026'],
    },
    offer: {
      firm: 'Haustechnik Muster GmbH',
      address: 'Beispielweg 3, 53773 Hennef',
      kind: 'Angebot',
      id: 'AN-2026-0088',
      date: '09.12.2026',
      to: 'Familie Albrecht, Hennef',
      title: 'Badumbau Obergeschoss',
      columns: { pos: 'Pos.', item: 'Leistung', qty: 'Menge', unit: 'EP', total: 'GP' },
      rows: [
        { item: 'Badewanne ausbauen und entsorgen', quantity: 1, unit: 'psch.', unitCents: 38000, totalCents: 38000 },
        { item: 'Bodengleiche Dusche 90 × 120 cm herstellen', quantity: 1, unit: 'St.', unitCents: 245000, totalCents: 245000 },
        {
          item: 'Wandfliesen Duschbereich bis Decke',
          flag: 'nachmessen',
          quantity: 9,
          unit: 'm²',
          measured: true,
          unitCents: 9800,
          totalCents: 88200,
        },
        { item: 'Waschtisch 60 cm liefern und montieren', quantity: 1, unit: 'St.', unitCents: 64000, totalCents: 64000 },
      ],
      net: 'Netto',
      vat: 'USt. 19 %',
      total: 'Gesamt',
      netCents: 435200,
      vatCents: 82688,
      grossCents: 517888,
      source: 'Einzelpreise aus Ihrer Preisliste 2026. Fliesenfläche laut Notiz geschätzt.',
    },
    foot: { label: 'Entwurf', text: 'wartet auf Ihre Freigabe', edit: 'Bearbeiten', approve: 'Freigeben' },
  },
  phone: {
    time: '09:30',
    app: 'Beleg erfassen',
    appLine: 'Haustechnik Muster, Baustellen-App',
    slip: {
      supplier: 'Kranich Sanitärhandel',
      number: 'Lieferschein LS-55102',
      line: '09.12.2026, Kommission Lindenstr. 8',
      lines: [
        { qty: '6 St.', item: 'T-Stück Press 22 mm' },
        { qty: '8 m', item: 'Kupferrohr 15 × 1,0 mm' },
        { qty: '1 St.', item: 'Heizkörper Typ 22, 600 × 1000' },
        { qty: '2 St.', item: 'Thermostatkopf' },
      ],
      hand: { qty: '+ 2', item: 'Ventil… ?' },
      received: 'Erhalten:',
      signature: 'T. Brück',
    },
    bookTo: 'Buchen auf',
    target: 'Lindenstraße 8, Troisdorf',
    found: '5 Zeilen, 1 unklar',
    unclear: { title: 'Handschriftlich ergänzt', text: '„+ 2 Ventil…“ nicht sicher lesbar. Bitte prüfen.', qty: '2 St.?' },
    book: '4 Positionen buchen',
  },
  captions: [
    {
      title: 'Sprachnotiz wird Angebot',
      text: 'Aus 41 Sekunden unterwegs entsteht ein Angebot in Ihrem Briefkopf, mit Leistungen und Preisen aus Ihren eigenen Listen.',
    },
    {
      title: 'Foto wird Buchung',
      text:
        'Der Lieferschein wird fotografiert, die Positionen stehen für den richtigen Auftrag bereit. ' +
        'Ein Tipp bucht sie, abends muss niemand mehr abtippen.',
    },
    {
      title: 'Unklares bleibt offen',
      text: 'Was nicht sicher lesbar ist, wird nicht geraten. Die Zeile bleibt markiert, bis jemand nachsieht.',
    },
  ],
};
