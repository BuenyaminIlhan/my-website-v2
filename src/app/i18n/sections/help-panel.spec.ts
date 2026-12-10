import { describe, it, expect } from 'vitest';
import { helpPanelDe } from './help-panel.de';
import { helpPanelEn } from './help-panel.en';
import { helpPanelButtonDe } from './help-panel-button.de';
import { helpPanelButtonEn } from './help-panel-button.en';
import { questionsDe } from './questions.de';
import { questionsEn } from './questions.en';
import { firstStepsDe } from './first-steps.de';
import { firstStepsEn } from './first-steps.en';

describe('help panel texts', () => {
  it.each([
    ['de', helpPanelDe, questionsDe, firstStepsDe],
    ['en', helpPanelEn, questionsEn, firstStepsEn],
  ] as const)('%s: three questions, taken from the home page texts and not written again', (_lang, panel, questions, steps) => {
    expect(panel.items).toHaveLength(3);
    expect(panel.items[0]).toBe(questions.items[0]);
    expect(panel.items[1]).toBe(questions.items[4]);
    expect(panel.items[2].answer).toBe(steps.firstCallBody);
  });

  it('asks about cost first and about the start last, in both languages', () => {
    expect(helpPanelDe.items.map(i => i.question)).toEqual([
      'Was kostet das?',
      'Wir sind kein Handwerksbetrieb. Passt das trotzdem?',
      'Wie fangen wir an?',
    ]);
    expect(helpPanelEn.items[0].question).toBe('How much does it cost?');
    expect(helpPanelEn.items[2].question).toBe('How do we get started?');
  });

  it('labels the button as the draft does and says plainly that no AI answers yet', () => {
    expect([helpPanelButtonDe.open, helpPanelButtonDe.close]).toEqual(['Fragen?', 'Schließen']);
    expect([helpPanelButtonEn.open, helpPanelButtonEn.close]).toEqual(['Questions?', 'Close']);
    expect(helpPanelButtonDe.loadError).toBe('Das Fenster ließ sich nicht laden. Schreiben Sie mir gern direkt.');
    expect(helpPanelDe.foot).toContain('noch keine KI');
    expect(helpPanelEn.foot).toContain('No AI answers here yet');
  });
});
