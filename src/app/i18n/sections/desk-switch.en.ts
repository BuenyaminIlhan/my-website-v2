/** The drawn source icon of a note on the desk. */
export type DeskNoteIcon = 'note' | 'whatsapp' | 'phone' | 'mail' | 'head';

/** One note on the desk: where it came from and what it says. */
export interface DeskNote {
  icon: DeskNoteIcon;
  /** Small amber label, e.g. "Zettel" or "WhatsApp". */
  source: string;
  text: string;
}

/** One row of the ordered list: the job and where it stands. */
export interface DeskRow {
  title: string;
  status: string;
  /** True while the job waits for the owner: drawn with the amber dot instead of the tick. */
  waiting: boolean;
}

/** Texts of the desk switch ("Heute / Mit Softlyx"). Both languages share this shape. */
export interface DeskSwitchText {
  eyebrowNumber: string;
  eyebrow: string;
  heading: string;
  lead: string;
  /** Accessible name of the group of two buttons. */
  switchLabel: string;
  /** Button for the messy desk. */
  today: string;
  /** Button for the ordered list. */
  withSoftlyx: string;
  /** Decorative caption over the desk; also names the list of notes. */
  deskCaption: string;
  /** Decorative caption over the ordered list. */
  listCaption: string;
  /** Accessible name of the ordered list. */
  listLabel: string;
  /** Exactly five notes, in the order of the prototype (their places live in the stylesheet). */
  notes: readonly [DeskNote, DeskNote, DeskNote, DeskNote, DeskNote];
  /** Exactly four rows; the second and the fourth wait for the owner. */
  rows: readonly [DeskRow, DeskRow, DeskRow, DeskRow];
}

export const deskSwitchEn: DeskSwitchText = {
  eyebrowNumber: '01',
  eyebrow: 'An ordinary Tuesday',
  heading: 'From muddle to a clear plan',
  lead:
    'This is what a Tuesday looks like in a lot of offices. Flip the switch and see where each job ends up.',
  switchLabel: 'Choose a view',
  today: 'Today',
  withSoftlyx: 'With Softlyx',
  deskCaption: 'Desk, 8.14 am',
  listCaption: 'Sorted, 8.14 am',
  listLabel: 'Jobs in order',
  notes: [
    { icon: 'note', source: 'Note', text: 'Ring Schmitz back!' },
    { icon: 'whatsapp', source: 'WhatsApp', text: 'Photo of the bathroom, no measurements' },
    { icon: 'phone', source: 'Phone', text: '3 missed calls' },
    { icon: 'mail', source: 'Email', text: 'Quote by Friday?' },
    { icon: 'head', source: 'In your head', text: 'Reorder the tiles' },
  ],
  rows: [
    { title: 'Schmitz enquiry', status: 'complete, with photos and measurements', waiting: false },
    { title: 'Schmitz quote', status: 'draft waiting for your approval', waiting: true },
    { title: 'Call Schmitz back', status: 'scheduled for 9 am today', waiting: false },
    { title: 'Tiles', status: 'order prepared, waiting for your okay', waiting: true },
  ],
};
