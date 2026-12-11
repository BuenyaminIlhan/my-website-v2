import type { IntakeTrade } from './intake-demo.en';

/** Office and services: a small agency. Every name and number is invented. */
export const intakeBueroEn: IntakeTrade = {
  firm: 'agency',
  invoice: {
    file: 'Invoice_D-26-0561.pdf',
    supplier: 'Druckhaus Seidel GmbH',
    address: 'Musterweg 9, 53113 Bonn',
    number: 'D-26-0561',
    date: '4 Dec 2026',
    refLabel: 'Your ref.',
    ref: 'Flyer Sonnenhof',
    lines: [
      { qty: '500 pcs', item: 'Flyer DL, colour both sides', cents: 8900 },
      { qty: '250 pcs', item: 'Business cards, matt', cents: 3900 },
      { qty: '1 pc', item: 'File check', cents: 1500 },
      { qty: '1 pc', item: 'Shipping', cents: 690 },
    ],
    netCents: 14990,
    vatCents: 2848,
    grossCents: 17838,
    due: '18 Dec 2026',
    recordId: 'ER-2026-0208',
    recordApp: 'Supplier invoice',
    check: {
      label: 'Project',
      value: 'P-031, Sonnenhof farm shop',
      flag: 'please check',
      reason: 'The invoice only says “Flyer Sonnenhof”. Project P-034 Sonnenhof holiday flats would also fit.',
    },
  },
  request: {
    when: 'Mon 18:20',
    customer: 'Customer',
    messages: [
      'Hello, we need new flyers for our café, ready by the end of January. Do you have time?',
      'Gladly. Roughly how many, is there a logo already, and when would a short call suit you?',
      'About 1,000, the logo is attached. A call on Tuesday morning would be good.',
      'Thanks, noted. You will get a suggested time tomorrow.',
    ],
    attachment: '1 file',
    morning: 'Tue 08:10',
    caseId: 'A-0144',
    title: 'Café Lindgrün',
    badge: 'prepared',
    rows: [
      { label: 'Request', value: 'Flyers for a café, approx. 1,000' },
      {
        label: 'Meeting',
        value: 'Preferred Tue morning',
        mark: { flag: 'please check', reason: 'Read as today. The Tuesday after would also fit.' },
      },
      { label: 'Files', value: '1 file', file: true },
      { label: 'Deadline', value: 'End of January' },
      { label: 'Contact', value: 'by email' },
    ],
    approval: { state: 'For approval', text: 'Suggested time Tue 10 am is ready.' },
  },
  note: {
    source: 'after the meeting, 11:15',
    duration: '0:52',
    place: 'Meeting Café Lindgrün',
    kind: 'Minutes',
    id: 'PR-2026-014',
    title: 'Meeting Café Lindgrün',
    transcript: [
      '“Café Lindgrün: flyers, a thousand, logo stays, the owner takes the photos herself.”',
      '“Draft by the twentieth of January, print at the end of January. I will send the quote by Friday.”',
    ],
    positions: [
      { name: 'Send quote', qty: 'by Fri', detail: 'assigned: you' },
      { name: 'Ask the owner for photos', qty: 'open', detail: 'assigned: you' },
      { name: 'Flyer draft', qty: 'by 20 Jan', detail: 'assigned: design' },
      { name: 'Order printing', qty: 'by 31 Jan', detail: '“End of January” read as 31 Jan', mark: { flag: 'check date' } },
    ],
    remark: 'Noted: the logo stays unchanged.',
  },
};
