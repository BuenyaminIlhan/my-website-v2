import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { softwareDe } from '../../../i18n/sections/software.de';
import { softwareEn } from '../../../i18n/sections/software.en';

/**
 * Three cards with line drawings: web apps, mobile apps, websites. Static content,
 * the only motion is the shared scroll reveal. The header's "Software & Apps" link
 * points at the section id.
 */
@Component({
  selector: 'app-home-software',
  imports: [Reveal],
  templateUrl: './software.html',
  styleUrl: './software.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSoftware {
  readonly text = sectionText({ de: softwareDe, en: softwareEn });
}
