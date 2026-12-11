import type { IntakeTrade } from './intake-demo.en';

/** Retail: a housewares shop. Every name and number is invented. */
export const intakeHandelEn: IntakeTrade = {
  firm: 'housewares',
  invoice: {
    file: 'Invoice_2026-3391.pdf',
    supplier: 'Weißgut Porzellan Großhandel',
    address: 'Musterstraße 30, 53757 Sankt Augustin',
    number: '2026/3391',
    date: '2 Dec 2026',
    refLabel: 'Order',
    ref: 'B-0417',
    lines: [
      { qty: '24 pcs', item: 'Coffee mug, white, 0.3 l', cents: 7440 },
      { qty: '12 pcs', item: 'Breakfast plate 21 cm', cents: 5040 },
      { qty: '6 pcs', item: 'Oval serving bowl', cents: 5880 },
      { qty: '4 pcs', item: 'Teapot 1.2 l, blue', cents: 5800 },
    ],
    netCents: 24160,
    vatCents: 4590,
    grossCents: 28750,
    due: '16 Dec 2026',
    recordId: 'WE-2026-0142',
    recordApp: 'Goods received',
    check: {
      label: 'Order',
      value: 'B-2026-0417 of 27 Nov',
      flag: 'check quantity',
      reason: '24 coffee mugs are charged, 18 were ordered.',
    },
  },
  request: {
    when: 'Fri 20:05',
    customer: 'Customer',
    messages: [
      'Hello, do you still have the blue teapot from the shop window? I would like one.',
      'I will pass that on to the shop. Shall we put it aside until Saturday, and how can we reach you?',
      'Yes, please. I will come by on Saturday around 11. Email is best. Photo attached.',
      'Thanks, noted. The shop will confirm the reservation first thing tomorrow.',
    ],
    attachment: '1 photo',
    morning: 'Sat 08:50',
    caseId: 'R-0087',
    title: 'Ms Engel',
    badge: 'reservation',
    rows: [
      {
        label: 'Item',
        value: 'Teapot 1.2 l, blue, 1 piece',
        mark: { flag: 'please check', reason: '“From the shop window” read as this item. Please look in the window.' },
      },
      { label: 'Stock', value: 'till shows 2 pieces' },
      { label: 'Photos', value: '1 photo', file: true },
      { label: 'Pickup', value: 'Sat around 11 am' },
      { label: 'Contact', value: 'by email' },
    ],
    approval: { state: 'For approval', text: 'Confirmation to Ms Engel is ready.' },
  },
  note: {
    source: 'walking through the stockroom, 18:10',
    duration: '0:33',
    place: 'Stockroom and shop floor',
    kind: 'Reorder',
    id: 'NB-2026-0052',
    title: 'Reorder Weißgut',
    transcript: [
      '“White mugs almost gone, six left. Only one blue teapot left.”',
      '“Green napkins, two boxes, and the breakfast plates in the corner are missing too.”',
    ],
    positions: [
      { name: 'Coffee mug, white, 0.3 l', qty: '24 pcs', detail: 'Minimum order 24' },
      { name: 'Teapot 1.2 l, blue', qty: '4 pcs', detail: 'Quantity not given in the note', mark: { flag: 'check quantity' } },
      { name: 'Napkins, green, 33 × 33 cm', qty: '2 boxes', detail: 'Supplier: Papeterie Nord' },
      { name: 'Breakfast plate 21 cm', qty: '12 pcs', detail: 'as in the last order' },
    ],
    remark: 'Noted: quantities rounded up to minimum orders.',
  },
};
