import type { FlowId, TradeId } from '../../intake-demo/intake-flow';

/*
 * The demo "Eingang wird Vorgang" in the hero of the home page: the shared labels
 * here, the scenes of each kind of business in intake-demo-<trade>.<lang>.ts. Every
 * name, firm, address and number is invented. Amounts are whole cents and carry no
 * currency sign: the demo formats them (intake-demo/money.ts), and the copy itself
 * names no price.
 *
 * Each scene marks exactly one thing for a person to check (`flag` and its reason):
 * the AI is not infallible, a person approves. That is the point of the demo.
 */

/** Something the AI is not sure about: the label on the mark and why. */
export interface IntakeMark {
  readonly flag: string;
  readonly reason: string;
}

export interface IntakeInvoiceLine {
  readonly qty: string;
  readonly item: string;
  readonly cents: number;
}

/** A supplier's invoice that arrives as a PDF by mail. */
export interface IntakeInvoice {
  readonly file: string;
  readonly supplier: string;
  readonly address: string;
  readonly number: string;
  readonly date: string;
  /** The reference printed on the invoice, e.g. "Ihr Zeichen", and its value. */
  readonly refLabel: string;
  readonly ref: string;
  readonly lines: readonly IntakeInvoiceLine[];
  readonly netCents: number;
  readonly vatCents: number;
  readonly grossCents: number;
  readonly due: string;
  /** The record the AI creates: its number and the kind of record. */
  readonly recordId: string;
  readonly recordApp: string;
  /** What the AI assigned the invoice to, marked for checking. */
  readonly check: IntakeMark & { readonly label: string; readonly value: string };
}

/** One field of the enquiry record. `file` shows the value as an attachment. */
export interface IntakeRow {
  readonly label: string;
  readonly value: string;
  readonly file?: true;
  readonly mark?: IntakeMark;
}

/** An enquiry in the website chat at night, complete by the morning. */
export interface IntakeRequest {
  readonly when: string;
  /** How the chat names the person who writes. */
  readonly customer: string;
  /** Customer, assistant, customer (with the attachment), assistant. */
  readonly messages: readonly [string, string, string, string];
  readonly attachment: string;
  readonly morning: string;
  readonly caseId: string;
  readonly title: string;
  readonly badge: string;
  readonly rows: readonly IntakeRow[];
  readonly approval: { readonly state: string; readonly text: string };
}

/** One position of the draft made from a voice note. `price`: priced from the price list. */
export interface IntakePosition {
  readonly name: string;
  readonly qty: string;
  readonly price?: true;
  readonly detail?: string;
  readonly mark?: Pick<IntakeMark, 'flag'>;
}

/** A voice note from the road or the site that becomes a draft. */
export interface IntakeNote {
  readonly source: string;
  readonly duration: string;
  readonly place: string;
  readonly kind: string;
  readonly id: string;
  readonly title: string;
  readonly transcript: readonly [string, string];
  readonly positions: readonly IntakePosition[];
  readonly remark: string;
}

/** The three scenes of one kind of business. */
export interface IntakeTrade {
  /** The example firm, named in the text version. */
  readonly firm: string;
  readonly invoice: IntakeInvoice;
  readonly request: IntakeRequest;
  readonly note: IntakeNote;
}

/** Amounts of an invoice as the demo formats them, for the text version. */
export interface IntakeMoney {
  readonly net: string;
  readonly gross: string;
}

/** The four answers of the text version: what came in, what the AI read, the record, the mark. */
export interface IntakeSummaryText<T> {
  readonly incoming: (scene: T) => string;
  readonly read: (scene: T, money: IntakeMoney) => string;
  readonly system: (scene: T) => string;
  readonly check: (scene: T) => string;
}

/** The labels shared by every kind of business. Both languages share this shape. */
export interface IntakeDemoText {
  readonly title: string;
  readonly badge: string;
  readonly tradesLabel: string;
  readonly trades: Readonly<Record<TradeId, { readonly label: string; readonly short: string }>>;
  readonly flowsLabel: string;
  readonly flows: Readonly<Record<FlowId, string>>;
  readonly stepsLabel: string;
  readonly steps: readonly [string, string, string, string];
  readonly status: { readonly starting: string; readonly done: string };
  readonly again: string;
  readonly asText: string;
  /** Wordmark of the notice under the demo; the stylesheet sets it in the mono face. */
  readonly noticeBrand: string;
  readonly notice: string;
  /** Text alternative of the picture: it points to the text version. */
  readonly picture: (flow: string, trade: string) => string;
  readonly incoming: string;
  readonly inSystem: string;
  /** The approve button in the picture. Part of the picture, it does nothing. */
  readonly approve: string;
  readonly invoice: {
    readonly received: string;
    readonly pdf: string;
    readonly heading: string;
    readonly number: string;
    readonly date: string;
    readonly qty: string;
    readonly item: string;
    readonly amount: string;
    readonly net: string;
    readonly vat: string;
    readonly total: string;
    readonly due: (date: string) => string;
    readonly dueRest: string;
    readonly record: (id: string) => string;
    readonly read: string;
    readonly fields: {
      readonly supplier: string;
      readonly number: string;
      readonly date: string;
      readonly gross: string;
      readonly due: string;
    };
    readonly approval: { readonly state: string; readonly text: string };
  };
  readonly request: {
    readonly source: (when: string) => string;
    readonly assistant: string;
    readonly record: (morning: string, id: string) => string;
  };
  readonly note: {
    readonly transcript: string;
    readonly play: string;
    readonly price: string;
    readonly priceSource: string;
    readonly record: (kind: string, id: string) => string;
    readonly badge: string;
    readonly approval: { readonly state: string; readonly text: string };
  };
  readonly summary: {
    readonly heading: (flow: string, trade: string, firm: string) => string;
    readonly terms: readonly [string, string, string, string];
    readonly invoice: IntakeSummaryText<IntakeInvoice>;
    readonly request: IntakeSummaryText<IntakeRequest>;
    readonly note: IntakeSummaryText<IntakeNote>;
  };
}

const marked = (label: string, mark: IntakeMark): string => `${label}, marked “${mark.flag}”. ${mark.reason}`;

export const intakeDemoEn: IntakeDemoText = {
  title: 'From inbox to task',
  badge: 'Example',
  tradesLabel: 'Show for:',
  trades: {
    handwerk: { label: 'Trades', short: 'Trades' },
    kurier: { label: 'Courier and transport', short: 'Courier' },
    handel: { label: 'Retail', short: 'Retail' },
    buero: { label: 'Office and services', short: 'Office' },
  },
  flowsLabel: 'Choose an example',
  flows: { invoice: 'Invoice', request: 'Enquiry', note: 'Voice note' },
  stepsLabel: 'The steps of each example',
  steps: ['Received', 'AI reads', 'In system', 'Approval'],
  status: { starting: 'starting', done: 'done' },
  again: 'Watch again',
  asText: 'Read as text',
  noticeBrand: 'softlyx_ example',
  notice: 'with invented data. Nothing here is read, booked or sent.',
  picture: (flow, trade) => `Example picture: ${flow}, ${trade}. The same steps are under “Read as text”.`,
  incoming: 'Comes in',
  inSystem: 'In your system',
  approve: 'Approve',
  invoice: {
    received: 'by email, 07:12',
    pdf: 'PDF',
    heading: 'Invoice',
    number: 'No.',
    date: 'Date',
    qty: 'Qty',
    item: 'Item',
    amount: 'Amount',
    net: 'Net',
    vat: 'VAT 19%',
    total: 'Total',
    due: (date) => `Payable by ${date}`,
    dueRest: ' without deduction.',
    record: (id) => `Record ${id}`,
    read: 'AI read',
    fields: { supplier: 'Supplier', number: 'Invoice no.', date: 'Date', gross: 'Gross amount', due: 'Due on' },
    approval: { state: 'For approval', text: 'Nothing has been booked.' },
  },
  request: {
    source: (when) => `Website chat, ${when}`,
    assistant: 'Assistant',
    record: (morning, id) => `${morning}, case ${id}`,
  },
  note: {
    transcript: 'Transcript',
    play: 'Play',
    price: 'Price:',
    priceSource: 'from your price list',
    record: (kind, id) => `${kind} ${id}`,
    badge: 'Draft',
    approval: { state: 'Draft', text: 'Waiting for your approval.' },
  },
  summary: {
    heading: (flow, trade, firm) => `${flow} (${trade}, example: ${firm})`,
    terms: ['Comes in', 'The AI reads', 'In the system', 'Please check'],
    invoice: {
      incoming: (i) => `By email at 07:12: an invoice as a PDF from ${i.supplier}.`,
      read: (i, money) =>
        `Supplier, number ${i.number}, date ${i.date}, ${i.refLabel.toLowerCase()} “${i.ref}”, ` +
        `${money.gross} gross (${money.net} net), payable by ${i.due}.`,
      system: (i) =>
        `${i.recordApp}, record ${i.recordId}, with ${i.check.label.toLowerCase()} ${i.check.value}. ` +
        'Nothing has been booked; the record waits for your approval.',
      check: (i) => marked(i.check.label, i.check),
    },
    request: {
      incoming: (r) => `${r.when} in the website chat: “${r.messages[0]}”`,
      read: (r) => `The assistant asks: “${r.messages[1]}” The answer: “${r.messages[2]}”`,
      system: (r) =>
        `${r.morning}, case ${r.caseId} (${r.title}). ` +
        `${r.rows.map((row) => `${row.label}: ${row.value}`).join('; ')}. ${r.approval.text} Nothing goes out without your approval.`,
      check: (r) => {
        const row = r.rows.find((x) => x.mark);
        return row?.mark ? marked(row.label, row.mark) : '';
      },
    },
    note: {
      incoming: (n) => `A voice note of ${n.duration} minutes, ${n.source}: ${n.place}.`,
      read: (n) => `Transcript: ${n.transcript.join(' ')}`,
      system: (n) =>
        `Draft ${n.kind.toLowerCase()} ${n.id}: ${n.positions.map((p) => `${p.name} (${p.qty})`).join(', ')}. ` +
        `${n.remark} The draft waits for your approval.`,
      check: (n) => {
        const position = n.positions.find((p) => p.mark);
        if (!position?.mark) return '';
        return `${position.name} (${position.qty}), marked “${position.mark.flag}”.${position.detail ? ` ${position.detail}.` : ''}`;
      },
    },
  },
};
