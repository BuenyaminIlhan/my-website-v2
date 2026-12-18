import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { aboutDe } from '../../../i18n/sections/about.de';
import { aboutEn } from '../../../i18n/sections/about.en';
import { aboutTr } from '../../../i18n/sections/about.tr';

/**
 * Portrait and two short paragraphs about who runs Softlyx. Static content, the only
 * motion is the shared scroll reveal. The owner's name stays out of text and image
 * description on purpose (guarded by the spec and by the head check).
 */
@Component({
  selector: 'app-home-about',
  imports: [Reveal],
  templateUrl: './about.html',
  styleUrl: './about.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeAbout {
  readonly text = sectionText({ de: aboutDe, en: aboutEn, tr: aboutTr });
}
