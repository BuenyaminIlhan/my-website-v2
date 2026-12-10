import type { IntakeTrade } from './intake-demo.en';

/** Trades: a plumbing and heating business. Every name and number is invented. */
export const intakeHandwerkEn: IntakeTrade = {
  firm: 'plumbing and heating',
  invoice: {
    file: 'RE-2026-04817_Kranich.pdf',
    supplier: 'Kranich Sanitärhandel GmbH',
    address: 'Musterstraße 12, 53721 Siegburg',
    number: 'RE-2026-04817',
    date: '3 Dec 2026',
    refLabel: 'Your ref.',
    ref: 'Site Lindenstr.',
    lines: [
      { qty: '12 m', item: 'Copper pipe 22 × 1.0 mm', cents: 11280 },
      { qty: '4 pcs', item: 'Press elbow 90°, 22 mm', cents: 2740 },
      { qty: '2 pcs', item: 'Angle valve ½ inch', cents: 2380 },
      { qty: '1 pc', item: 'Single-lever basin mixer', cents: 14800 },
    ],
    netCents: 31200,
    vatCents: 5928,
    grossCents: 37128,
    due: '17 Dec 2026',
    recordId: 'ER-2026-0193',
    recordApp: 'Supplier invoice',
    check: {
      label: 'Site',
      value: 'Lindenstraße 8, Troisdorf',
      flag: 'please check',
      reason: 'The invoice only says “Site Lindenstr.”. Lindenstraße 21 in Siegburg would also fit.',
    },
  },
  request: {
    when: 'Tue 21:47',
    customer: 'Customer',
    messages: [
      'Hello, our kitchen tap has been dripping since yesterday. Could you take a look?',
      'Of course. Where is it, do you have a photo, and when can we reach you tomorrow?',
      'Siegburg, Ringstraße. Photo attached, on my mobile from 8 am.',
      'Thanks, all noted. The business will get back to you first thing tomorrow.',
    ],
    attachment: '1 photo',
    morning: 'Wed 07:30',
    caseId: 'A-0312',
    title: 'Ms Wolters',
    badge: 'complete',
    rows: [
      { label: 'Request', value: 'Kitchen tap dripping since yesterday' },
      {
        label: 'Location',
        value: 'Siegburg, Ringstraße',
        mark: { flag: 'please check', reason: 'The house number is still missing. Ask when calling back.' },
      },
      { label: 'Photos', value: '1 photo', file: true },
      { label: 'Call back', value: 'Wed from 8 am, mobile' },
      { label: 'Urgency', value: 'Normal, only dripping' },
    ],
    approval: { state: 'For approval', text: 'Reply to Ms Wolters is ready.' },
  },
  note: {
    source: 'from the building site, 14:32',
    duration: '0:41',
    place: 'Bathroom refit, upper floor, Hennef',
    kind: 'Quote',
    id: 'AN-2026-0088',
    title: 'Bathroom refit upstairs, Hennef',
    transcript: [
      '“Bathroom upstairs: tub out, walk-in shower in, ninety by a hundred and twenty.”',
      '“Tile the shower wall up to the ceiling, about nine square metres. Toilet stays, new washbasin, sixty.”',
    ],
    positions: [
      { name: 'Remove and dispose of bathtub', qty: 'lump sum', price: true },
      { name: 'Walk-in shower 90 × 120 cm', qty: '1 pc', price: true },
      { name: 'Wall tiles, shower area up to ceiling', qty: 'approx. 9 m²', price: true, mark: { flag: 'please measure' } },
      { name: 'Washbasin 60 cm, supply and fit', qty: '1 pc', price: true },
    ],
    remark: 'Noted: the toilet stays and is not part of the quote.',
  },
};
