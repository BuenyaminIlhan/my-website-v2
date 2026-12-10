import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { newHomePath } from '../../../i18n/new-home';
import { sectionText } from '../../../i18n/sections/section-text';
import { heroDe } from '../../../i18n/sections/hero.de';
import { heroEn } from '../../../i18n/sections/hero.en';
import { SignalLines } from '../../../motion/signal-lines/signal-lines';

/**
 * Top of the new home page: eyebrow, the page's only h1, lead, two buttons and a
 * decorative ruler. The right column is reserved for the check console.
 */
@Component({
  selector: 'app-home-hero',
  imports: [RouterLink, SignalLines],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHero {
  private lang = inject(LangService);
  readonly text = sectionText({ de: heroDe, en: heroEn });

  /**
   * Target of the two buttons: the new home page in the current language.
   * The document has a <base href>, so a bare "#fragment" would leave this page.
   */
  page(): string {
    return newHomePath(this.lang.current());
  }
}
