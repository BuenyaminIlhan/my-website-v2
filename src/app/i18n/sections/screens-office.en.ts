import type { ScreensBlockText } from './screens.en';

/**
 * Block "So sieht das bei Ihnen aus" of the office assistant page: two jobs of the
 * paperwork at Haustechnik Muster, the invented plumbing and heating business of the
 * hero demo. The voice note, the quote number, the supplier and the site are the hero
 * demo's, so the two pictures tell the same story. Every name and number is invented.
 *
 * Amounts are whole cents; the components format them with the money helper, so no
 * currency sign stands in this file (see testing/text-rules.ts).
 */

/** The side column of the window: the voice note and what was done with it. */
export interface ScreensOfficeMemo {
  readonly heading: string;
  /** Length of the recording, "0:41". The first caption names the same seconds. */
  readonly duration: string;
  /** What was said, in quotation marks: the words of the hero demo's voice note. */
  readonly transcript: string;
  /** Ticked lines under the note. The second names the number of rows of the quote. */
  readonly steps: readonly string[];
}

/** One row of the quote. Total = quantity × unit price, in cents. */
export interface ScreensOfferRow {
  readonly item: string;
  /** A small marker after the item: the quantity is only estimated. */
  readonly flag?: string;
  readonly quantity: number;
  readonly unit: string;
  /** A measured quantity is shown with two decimals ("9,00 m²"), a count without. */
  readonly measured?: true;
  readonly unitCents: number;
  readonly totalCents: number;
}

/** The quote on paper, in the business's own letterhead. */
export interface ScreensOffer {
  readonly firm: string;
  readonly address: string;
  /** "Angebot", "Quote". */
  readonly kind: string;
  /** Number of the quote: the hero demo's. */
  readonly id: string;
  readonly date: string;
  /** Who gets it, with the town. */
  readonly to: string;
  readonly title: string;
  /** Column heads. The two price columns get the currency sign from the component. */
  readonly columns: {
    readonly pos: string;
    readonly item: string;
    readonly qty: string;
    readonly unit: string;
    readonly total: string;
  };
  readonly rows: readonly ScreensOfferRow[];
  readonly net: string;
  readonly vat: string;
  readonly total: string;
  readonly netCents: number;
  /** 19 % of the net amount. */
  readonly vatCents: number;
  readonly grossCents: number;
  /** Where the prices and quantities come from. */
  readonly source: string;
}

/** The bottom line of the window: the quote is a draft and waits for approval. */
export interface ScreensOfficeFoot {
  readonly label: string;
  readonly text: string;
  readonly edit: string;
  readonly approve: string;
}

/** The window: a quote drafted from a voice note. */
export interface ScreensOfficeWindow {
  readonly title: string;
  /** Shown after the title where the window is wide enough. */
  readonly context: string;
  readonly time: string;
  readonly memo: ScreensOfficeMemo;
  readonly offer: ScreensOffer;
  readonly foot: ScreensOfficeFoot;
}

/** One printed line of the delivery note, also a ticked row of the booking. */
export interface ScreensSlipLine {
  readonly qty: string;
  readonly item: string;
}

/** The delivery note as the camera sees it. */
export interface ScreensSlip {
  /** The supplier of the hero demo's invoice, without the legal form. */
  readonly supplier: string;
  readonly number: string;
  /** Date and the site the goods were delivered for. */
  readonly line: string;
  readonly lines: readonly ScreensSlipLine[];
  /** The line written on by hand: not clearly legible. */
  readonly hand: ScreensSlipLine;
  readonly received: string;
  /** The handwritten signature of whoever took the goods. */
  readonly signature: string;
}

/** The row of the booking that is not booked: the handwritten line. */
export interface ScreensUnclearRow {
  readonly title: string;
  readonly text: string;
  readonly qty: string;
}

/** The phone: the business's site app with the camera on a delivery note. */
export interface ScreensOfficePhone {
  /** Clock in the status bar. */
  readonly time: string;
  readonly app: string;
  readonly appLine: string;
  readonly slip: ScreensSlip;
  readonly bookTo: string;
  /** The job the material goes to: the hero demo's site. */
  readonly target: string;
  /** "5 Zeilen, 1 unklar": the ticked rows plus the unclear one, and the unclear one. */
  readonly found: string;
  readonly unclear: ScreensUnclearRow;
  /** The drawn button; names the number of ticked rows. */
  readonly book: string;
}

export interface ScreensOfficeText extends ScreensBlockText {
  readonly window: ScreensOfficeWindow;
  readonly phone: ScreensOfficePhone;
}

export const screensOfficeEn: ScreensOfficeText = {
  heading: 'Notes and photos become paperwork that is already prepared',
  lead:
    'Two processes from an example business. An AI turns a voice note into a quote on your own letterhead ' +
    'and a photo of a delivery note into a booking to the right job. The AI prepares, you approve.',
  windowLabel:
    'Example picture, the office computer: a voice note from the road has become a quote on the letterhead of ' +
    'Haustechnik Muster, with four items and prices from the business’s own price list. It is a draft waiting for approval.',
  phoneLabel:
    'Example picture, a phone on a building site: a delivery note has been photographed, and four items are read and ready ' +
    'to book to the job at Lindenstraße 8, Troisdorf. One handwritten line cannot be read for certain and is marked for checking.',
  window: {
    title: 'Quotes',
    context: 'Haustechnik Muster',
    time: 'Wed 9 Dec, 16:05',
    memo: {
      heading: 'From the voice note',
      duration: '0:41',
      transcript:
        '“Bathroom upstairs: tub out, walk-in shower in, ninety by a hundred and twenty. Tile the shower wall up to the ' +
        'ceiling, about nine square metres. Toilet stays, new washbasin, sixty.”',
      steps: ['Transcript made, 14:33', '4 items from your service catalogue', 'Prices from price list 2026'],
    },
    offer: {
      firm: 'Haustechnik Muster GmbH',
      address: 'Beispielweg 3, 53773 Hennef',
      kind: 'Quote',
      id: 'AN-2026-0088',
      date: '9 Dec 2026',
      to: 'Albrecht family, Hennef',
      title: 'Bathroom refit, upper floor',
      columns: { pos: 'No.', item: 'Item', qty: 'Qty', unit: 'Price', total: 'Total' },
      rows: [
        { item: 'Remove and dispose of bath', quantity: 1, unit: 'lump sum', unitCents: 38000, totalCents: 38000 },
        { item: 'Build walk-in shower 90 × 120 cm', quantity: 1, unit: 'pc', unitCents: 245000, totalCents: 245000 },
        {
          item: 'Wall tiles in shower, to ceiling',
          flag: 'measure',
          quantity: 9,
          unit: 'm²',
          measured: true,
          unitCents: 9800,
          totalCents: 88200,
        },
        { item: 'Supply and fit washbasin 60 cm', quantity: 1, unit: 'pc', unitCents: 64000, totalCents: 64000 },
      ],
      net: 'Net',
      vat: 'VAT 19%',
      total: 'Total',
      netCents: 435200,
      vatCents: 82688,
      grossCents: 517888,
      source: 'Unit prices from your price list 2026. Tile area estimated from the note.',
    },
    foot: { label: 'Draft', text: 'waiting for your approval', edit: 'Edit', approve: 'Approve' },
  },
  phone: {
    time: '09:30',
    app: 'Capture receipt',
    appLine: 'Haustechnik Muster, site app',
    slip: {
      supplier: 'Kranich Sanitärhandel',
      number: 'Delivery note LS-55102',
      line: '9 Dec 2026, site Lindenstr. 8',
      lines: [
        { qty: '6 pcs', item: 'Press tee 22 mm' },
        { qty: '8 m', item: 'Copper pipe 15 × 1.0 mm' },
        { qty: '1 pc', item: 'Radiator type 22, 600 × 1000' },
        { qty: '2 pcs', item: 'Thermostatic head' },
      ],
      hand: { qty: '+ 2', item: 'Valve… ?' },
      received: 'Received:',
      signature: 'T. Brück',
    },
    bookTo: 'Book to',
    target: 'Lindenstraße 8, Troisdorf',
    found: '5 lines, 1 unclear',
    unclear: { title: 'Added by hand', text: '“+ 2 Valve…” is not clearly legible. Please check.', qty: '2 pcs?' },
    book: 'Book 4 items',
  },
  captions: [
    {
      title: 'Voice note becomes quote',
      text: '41 seconds on the road become a quote on your letterhead, with items and prices from your own lists.',
    },
    {
      title: 'Photo becomes booking',
      text:
        'The delivery note is photographed, and the items are ready for the right job. ' +
        'One tap books them, and nobody has to type them up in the evening.',
    },
    {
      title: 'Unclear stays open',
      text: 'What cannot be read for certain is not guessed. The line stays marked until someone checks it.',
    },
  ],
};
