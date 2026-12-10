import type { IntakeDemoText, IntakeMark } from './intake-demo.en';

const markiert = (label: string, mark: IntakeMark): string => `${label}, markiert mit „${mark.flag}“. ${mark.reason}`;

export const intakeDemoDe: IntakeDemoText = {
  title: 'Eingang wird Vorgang',
  badge: 'Beispiel',
  tradesLabel: 'Zeigen für:',
  trades: {
    handwerk: { label: 'Handwerk', short: 'Handwerk' },
    kurier: { label: 'Kurier und Transport', short: 'Kurier' },
    handel: { label: 'Einzelhandel', short: 'Handel' },
    buero: { label: 'Büro und Dienstleistung', short: 'Büro' },
  },
  flowsLabel: 'Beispiel wählen',
  flows: { invoice: 'Rechnung', request: 'Anfrage', note: 'Sprachnotiz' },
  stepsLabel: 'Ablauf jedes Beispiels',
  steps: ['Eingang', 'KI liest', 'Im System', 'Freigabe'],
  status: { starting: 'startet', done: 'fertig' },
  again: 'Nochmal ansehen',
  asText: 'Als Text lesen',
  noticeBrand: 'softlyx_ beispiel',
  notice: 'mit erfundenen Daten. Hier wird nichts gelesen, gebucht oder verschickt.',
  picture: (flow, trade) => `Beispielbild: ${flow}, ${trade}. Derselbe Ablauf steht unter „Als Text lesen“.`,
  incoming: 'Kommt herein',
  inSystem: 'In Ihrem System',
  approve: 'Freigeben',
  invoice: {
    received: 'per Mail, 07:12',
    pdf: 'PDF',
    heading: 'Rechnung',
    number: 'Nr.',
    date: 'Datum',
    qty: 'Menge',
    item: 'Artikel',
    amount: 'Betrag',
    net: 'Netto',
    vat: 'USt. 19 %',
    total: 'Gesamt',
    due: (date) => `Zahlbar bis ${date}`,
    dueRest: ' ohne Abzug.',
    record: (id) => `Beleg ${id}`,
    read: 'KI gelesen',
    fields: { supplier: 'Lieferant', number: 'Rechnungsnr.', date: 'Datum', gross: 'Betrag brutto', due: 'Fällig am' },
    approval: { state: 'Zur Freigabe', text: 'Nichts ist gebucht.' },
  },
  request: {
    source: (when) => `Website-Chat, ${when}`,
    assistant: 'Assistent',
    record: (morning, id) => `${morning}, Vorgang ${id}`,
  },
  note: {
    transcript: 'Mitschrift',
    play: 'Abspielen',
    price: 'Preis:',
    priceSource: 'aus Ihrer Preisliste',
    record: (kind, id) => `${kind} ${id}`,
    badge: 'Entwurf',
    approval: { state: 'Entwurf', text: 'Wartet auf Ihre Freigabe.' },
  },
  summary: {
    heading: (flow, trade, firm) => `${flow} (${trade}, Beispiel ${firm})`,
    terms: ['Kommt herein', 'Die KI liest', 'Im System', 'Bitte prüfen'],
    invoice: {
      incoming: (i) => `Per Mail um 07:12: eine Rechnung als PDF von ${i.supplier}.`,
      read: (i, money) =>
        `Lieferant, Nummer ${i.number}, Datum ${i.date}, ${i.refLabel} „${i.ref}“, ` +
        `Betrag ${money.gross} brutto (${money.net} netto), zahlbar bis ${i.due}.`,
      system: (i) =>
        `${i.recordApp}, Beleg ${i.recordId}, mit ${i.check.label} ${i.check.value}. ` +
        'Nichts ist gebucht, der Beleg wartet auf Ihre Freigabe.',
      check: (i) => markiert(i.check.label, i.check),
    },
    request: {
      incoming: (r) => `${r.when} im Chat auf der Website: „${r.messages[0]}“`,
      read: (r) => `Der Assistent fragt nach: „${r.messages[1]}“ Die Antwort: „${r.messages[2]}“`,
      system: (r) =>
        `${r.morning}, Vorgang ${r.caseId} (${r.title}). ` +
        `${r.rows.map((row) => `${row.label}: ${row.value}`).join('; ')}. ${r.approval.text} Raus geht nichts ohne Ihre Freigabe.`,
      check: (r) => {
        const row = r.rows.find((x) => x.mark);
        return row?.mark ? markiert(row.label, row.mark) : '';
      },
    },
    note: {
      incoming: (n) => `Eine Sprachnotiz von ${n.duration} Minuten, ${n.source}: ${n.place}.`,
      read: (n) => `Mitschrift: ${n.transcript.join(' ')}`,
      system: (n) =>
        `Entwurf ${n.kind} ${n.id}: ${n.positions.map((p) => `${p.name} (${p.qty})`).join(', ')}. ` +
        `${n.remark} Der Entwurf wartet auf Ihre Freigabe.`,
      check: (n) => {
        const position = n.positions.find((p) => p.mark);
        if (!position?.mark) return '';
        return `${position.name} (${position.qty}), markiert mit „${position.mark.flag}“.${position.detail ? ` ${position.detail}.` : ''}`;
      },
    },
  },
};
