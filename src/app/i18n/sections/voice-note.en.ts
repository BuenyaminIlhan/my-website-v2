/** One line of the draft: what is done and how much of it. No price, ever. */
export interface VoiceNotePosition {
  readonly name: string;
  readonly quantity: string;
}

/** Texts of the voice note example inside the solutions section. Both languages share this shape. */
export interface VoiceNoteText {
  /** Small label above the heading; it says that this is an example. */
  eyebrow: string;
  heading: string;
  /** Length shown next to the waveform. */
  length: string;
  /** What was said into the phone, with quotation marks. */
  quote: string;
  button: string;
  /** Label of the button once a draft stands there. */
  buttonAgain: string;
  placeholder: string;
  /** The two small labels at the top of the draft. */
  draftKind: string;
  draftSource: string;
  draftTitle: string;
  positions: readonly VoiceNotePosition[];
  /** Foot line with the requested date and where the prices come from. */
  wish: string;
  approval: string;
  /** Said by screen readers while the draft builds up. */
  announceRunning: string;
  /** Said by screen readers when the draft is complete; the draft title follows. */
  announceDone: string;
}

export const voiceNoteEn: VoiceNoteText = {
  eyebrow: 'An example to try',
  heading: 'A voice note from the van',
  length: '0:14',
  quote:
    '‘Bathroom for the Schmitz family, eight square metres. Old tiles out, new ones in, plus a level-access ' +
    'shower. They want it finished by the end of March.’',
  button: 'Draft the quote',
  buttonAgain: 'Draft it again',
  placeholder: 'Your draft will appear here.',
  draftKind: 'Draft',
  draftSource: 'from a voice note, 0:14',
  draftTitle: 'Quote for a bathroom refit, Schmitz family',
  positions: [
    { name: 'Remove the old tiles', quantity: '8 m²' },
    { name: 'Lay the new tiles', quantity: '8 m²' },
    { name: 'Fit a level-access shower', quantity: '1 unit' },
  ],
  wish: 'Requested date: finished by the end of March. Prices come from your own price list.',
  approval: 'Draft only. Waiting for your sign-off.',
  announceRunning: 'The draft is being written.',
  announceDone: 'The draft is ready:',
};
