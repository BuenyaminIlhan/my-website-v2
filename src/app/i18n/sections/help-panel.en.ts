import { questionsEn, type QuestionItem } from './questions.en';
import { firstStepsEn } from './first-steps.en';

/** Texts of the help panel (button "Questions?" and its window). Both languages share this shape. */
export interface HelpPanelText {
  /** Label of the button while the window is closed, and while it is open. */
  open: string;
  close: string;
  /** Accessible name of the close button inside the window. */
  closeLabel: string;
  title: string;
  /** Says what the window is, in one line, before anything else. */
  hint: string;
  questionsLabel: string;
  items: readonly QuestionItem[];
  waysLabel: string;
  request: string;
  /** Says honestly that this is no assistant yet. */
  foot: string;
}

/**
 * The three questions are not written again here: cost and "is this for us" are the
 * home page's own questions, "how do we start" takes the answer of the first call.
 * Only the label of the third question is new.
 */
export const helpPanelEn: HelpPanelText = {
  open: 'Questions?',
  close: 'Close',
  closeLabel: 'Close window',
  title: 'Questions for softlyx',
  hint: 'Our assistant is being set up. Until then you will find short answers here and the direct way to me.',
  questionsLabel: 'Common questions',
  items: [
    questionsEn.items[0],
    questionsEn.items[4],
    { question: 'How do we get started?', answer: firstStepsEn.firstCallBody },
  ],
  waysLabel: 'Prefer to talk directly',
  request: 'Send an enquiry',
  foot: 'No AI answers here yet. The answers above are fixed.',
};
