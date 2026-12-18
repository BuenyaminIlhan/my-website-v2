import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { REFERENCES_PAGE_KEY, pagePathFor } from '../../../i18n/route-map';
import { sectionText } from '../../../i18n/sections/section-text';
import { referencesStripDe } from '../../../i18n/sections/references-strip.de';
import { referencesStripEn } from '../../../i18n/sections/references-strip.en';
import { referencesStripTr } from '../../../i18n/sections/references-strip.tr';

/**
 * Quiet strip under the hero: who uses the software every day, and a text link to the
 * page with all references. Not a numbered section, so it has no heading; the label
 * names it for assistive tech.
 */
@Component({
  selector: 'app-home-references-strip',
  imports: [RouterLink],
  templateUrl: './references-strip.html',
  styleUrl: './references-strip.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeReferencesStrip {
  private readonly lang = inject(LangService);

  readonly text = sectionText({ de: referencesStripDe, en: referencesStripEn, tr: referencesStripTr });

  /** In-app path of the references page, the link under the list. */
  readonly pagePath = computed(() => pagePathFor(REFERENCES_PAGE_KEY, this.lang.current()));
}
