import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { newHomePath } from '../../../i18n/new-home';
import { sectionText } from '../../../i18n/sections/section-text';
import { heroDe } from '../../../i18n/sections/hero.de';
import { heroEn } from '../../../i18n/sections/hero.en';
import { heroTr } from '../../../i18n/sections/hero.tr';
import { SignalLines } from '../../../motion/signal-lines/signal-lines';
import { SiteCheck } from '../../../site-check/site-check';

/**
 * Top of the new home page: eyebrow, the page's only h1, lead, two buttons and a
 * decorative ruler. The right column holds the check console, which spans both
 * columns while it runs and shows its result.
 */
@Component({
  selector: 'app-home-hero',
  imports: [RouterLink, SignalLines, SiteCheck],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHero {
  private lang = inject(LangService);
  readonly text = sectionText({ de: heroDe, en: heroEn, tr: heroTr });
  /** True while the console runs or shows its result: it then spans the whole grid. */
  protected readonly staged = signal(false);

  /**
   * Target of the two buttons: the new home page in the current language.
   * The document has a <base href>, so a bare "#fragment" would leave this page.
   */
  page(): string {
    return newHomePath(this.lang.current());
  }
}
