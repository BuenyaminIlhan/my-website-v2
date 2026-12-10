/**
 * Labels of the help button. Kept apart from the texts of its window (help-panel.en.ts):
 * the button belongs to the first load of every page, the window's texts do not.
 */
export interface HelpPanelButtonText {
  /** Label while the window is closed, and while it is open. */
  open: string;
  close: string;
  /** Shown in place of the window when its code could not be loaded (no network). */
  loadError: string;
  /** Label of the link to the contact form beside that message. */
  request: string;
}

export const helpPanelButtonEn: HelpPanelButtonText = {
  open: 'Questions?',
  close: 'Close',
  loadError: 'The window could not be loaded. Feel free to write to me directly.',
  request: 'Send an enquiry',
};
