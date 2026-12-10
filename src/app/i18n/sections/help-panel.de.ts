import { questionsDe } from './questions.de';
import { firstStepsDe } from './first-steps.de';
import type { HelpPanelText } from './help-panel.en';

/** Texte des Hilfefensters, siehe help-panel.en.ts: die Fragen stammen aus den vorhandenen Texten. */
export const helpPanelDe: HelpPanelText = {
  open: 'Fragen?',
  close: 'Schließen',
  closeLabel: 'Fenster schließen',
  title: 'Fragen an softlyx',
  hint: 'Unser Assistent wird gerade eingerichtet. Bis dahin finden Sie hier kurze Antworten und den direkten Weg zu mir.',
  questionsLabel: 'Häufige Fragen',
  items: [
    questionsDe.items[0],
    questionsDe.items[4],
    { question: 'Wie fängt man an?', answer: firstStepsDe.firstCallBody },
  ],
  waysLabel: 'Lieber direkt',
  request: 'Anfrage schreiben',
  foot: 'Hier antwortet noch keine KI. Die Antworten oben sind fest hinterlegt.',
};
