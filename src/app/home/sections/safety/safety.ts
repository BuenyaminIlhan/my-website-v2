import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { safetyDe } from '../../../i18n/sections/safety.de';
import { safetyEn } from '../../../i18n/sections/safety.en';
import { safetyTr } from '../../../i18n/sections/safety.tr';

/**
 * Three statements about data and control. Static content: the only motion is the
 * shared scroll reveal on the left block and on each statement.
 */
@Component({
  selector: 'app-home-safety',
  imports: [Reveal],
  templateUrl: './safety.html',
  styleUrl: './safety.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSafety {
  readonly text = sectionText({ de: safetyDe, en: safetyEn, tr: safetyTr });
}
