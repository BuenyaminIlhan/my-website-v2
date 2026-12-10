/**
 * Labels of the help button. Kept apart from the texts of its window (help-panel.en.ts):
 * the button belongs to the first load of every page, the window's texts do not.
 */
export interface HelpPanelButtonText {
  /** Label while the window is closed, and while it is open. */
  open: string;
  close: string;
}

export const helpPanelButtonEn: HelpPanelButtonText = {
  open: 'Questions?',
  close: 'Close',
};
