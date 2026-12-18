import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { questionsDe } from '../../../i18n/sections/questions.de';
import { questionsEn } from '../../../i18n/sections/questions.en';
import { questionsTr } from '../../../i18n/sections/questions.tr';

/**
 * Five questions built from the native details and summary elements: they open and
 * close without any script and every answer is in the prerendered HTML. The first
 * one starts open. No script runs in this component.
 */
@Component({
  selector: 'app-home-questions',
  imports: [Reveal],
  templateUrl: './questions.html',
  styleUrl: './questions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeQuestions {
  readonly text = sectionText({ de: questionsDe, en: questionsEn, tr: questionsTr });
}
