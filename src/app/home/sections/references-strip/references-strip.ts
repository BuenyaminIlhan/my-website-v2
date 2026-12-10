import { ChangeDetectionStrategy, Component } from '@angular/core';
import { sectionText } from '../../../i18n/sections/section-text';
import { referencesStripDe } from '../../../i18n/sections/references-strip.de';
import { referencesStripEn } from '../../../i18n/sections/references-strip.en';

/**
 * Quiet strip under the hero: who uses the software every day. Not a numbered
 * section, so it has no heading; the label names it for assistive tech.
 */
@Component({
  selector: 'app-home-references-strip',
  templateUrl: './references-strip.html',
  styleUrl: './references-strip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeReferencesStrip {
  readonly text = sectionText({ de: referencesStripDe, en: referencesStripEn });
}
