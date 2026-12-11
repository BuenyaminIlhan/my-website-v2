import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { newHomePath } from '../../../i18n/new-home';
import { sectionText } from '../../../i18n/sections/section-text';
import { heroDe } from '../../../i18n/sections/hero.de';
import { heroEn } from '../../../i18n/sections/hero.en';
import { SignalLines } from '../../../motion/signal-lines/signal-lines';
import { SiteCheck } from '../../../site-check/site-check';
import { IntakeDemo } from '../../../intake-demo/intake-demo';
import { INTAKE_DEMO } from '../../../intake-demo/intake-demo-switch';

/**
 * Top of the new home page: eyebrow, the page's only h1, lead, two buttons and a
 * decorative ruler. The right column holds the check console, which spans both
 * columns while it runs and shows its result. With the switch for the intake demo
 * on, the demo "Eingang wird Vorgang" and its lead take the place of the console.
 */
@Component({
  selector: 'app-home-hero',
  imports: [RouterLink, SignalLines, SiteCheck, IntakeDemo],
  templateUrl: './hero.html',
  styleUrl: './hero.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeHero {
  private lang = inject(LangService);
  readonly text = sectionText({ de: heroDe, en: heroEn });
  /** The intake demo instead of the check console (SITE_CONFIG.features.intakeDemo). */
  protected readonly intakeDemo = inject(INTAKE_DEMO);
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
