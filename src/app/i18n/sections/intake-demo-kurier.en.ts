import type { IntakeTrade } from './intake-demo.en';

/** Courier and transport: a courier service. Every name and number is invented; the registration is a placeholder. */
export const intakeKurierEn: IntakeTrade = {
  firm: 'courier service',
  invoice: {
    file: 'Workshop_invoice_7731.pdf',
    supplier: 'Autoservice Ahorn GmbH',
    address: 'Musterring 5, 53842 Troisdorf',
    number: 'WR-7731',
    date: '5 Dec 2026',
    refLabel: 'Reg. no.',
    ref: 'SU-XY 12',
    lines: [
      { qty: '1 pc', item: 'Service to manufacturer spec', cents: 18900 },
      { qty: '6.5 l', item: 'Engine oil 5W-30', cents: 7150 },
      { qty: '1 pc', item: 'Oil filter', cents: 1490 },
      { qty: '1 set', item: 'Front wiper blades', cents: 2480 },
    ],
    netCents: 30020,
    vatCents: 5704,
    grossCents: 35724,
    due: '19 Dec 2026',
    recordId: 'ER-2026-0211',
    recordApp: 'Vehicle costs',
    check: {
      label: 'Vehicle',
      value: 'SU-XY 123, van',
      flag: 'please check',
      reason: 'The invoice only says “SU-XY 12”. Vehicle SU-XY 128 would also fit.',
    },
  },
  request: {
    when: 'Thu 19:40',
    customer: 'Customer',
    messages: [
      'Good evening, two pallets need to go from Troisdorf to Cologne tomorrow. Is that still possible?',
      'We will check. How heavy are the pallets, where exactly are they going, and by when do they need to be there?',
      'About 300 kg each, standard pallets. To Köln-Porz, by 12 noon. Photo attached.',
      'Thanks, all noted. Dispatch will confirm first thing tomorrow.',
    ],
    attachment: '1 photo',
    morning: 'Fri 06:45',
    caseId: 'T-0418',
    title: 'Lindner Werkzeuge',
    badge: 'complete',
    rows: [
      { label: 'Job', value: '2 pallets, approx. 300 kg each' },
      {
        label: 'Pickup',
        value: 'Troisdorf, from 8 am',
        mark: { flag: 'please check', reason: 'The customer gave no pickup time. 8 am is assumed.' },
      },
      { label: 'Destination', value: 'Köln-Porz' },
      { label: 'Photos', value: '1 photo', file: true },
      { label: 'Time window', value: 'Fri by 12 noon' },
    ],
    approval: { state: 'For confirmation', text: 'Confirmation to Lindner is ready.' },
  },
  note: {
    source: 'after the delivery, 10:42',
    duration: '0:28',
    place: 'Route 3, Köln-Porz',
    kind: 'Proof of delivery',
    id: 'ZN-2026-1187',
    title: 'Delivery Köln-Porz',
    transcript: [
      '“Porz is done, two pallets, Mr Brandt signed at ten forty.”',
      '“One pallet slightly dented on the outside, goods fine according to the recipient. Photo taken.”',
    ],
    positions: [
      { name: 'Delivered in Köln-Porz', qty: '10:40' },
      { name: 'Pallets handed over', qty: '2 of 2' },
      { name: 'Receipt signed', qty: 'H. Brandt' },
      {
        name: 'Pallet damaged outside, goods fine',
        qty: '1 pal.',
        detail: 'Photo: 1 picture from the driver',
        mark: { flag: 'please check' },
      },
    ],
    remark: 'Noted: only the packaging is damaged.',
  },
};
