import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../../services/lang.service';
import { Reveal } from '../../../motion/reveal/reveal';
import { sectionText } from '../../../i18n/sections/section-text';
import { SOFTWARE_PAGE_KEY, pagePathFor } from '../../../i18n/route-map';
import { softwareDe } from '../../../i18n/sections/software.de';
import { softwareEn } from '../../../i18n/sections/software.en';
import { softwareTr } from '../../../i18n/sections/software.tr';

/**
 * Three cards with line drawings: web apps, mobile apps, websites, then a text link to
 * the page about software and apps. Static content, the only motion is the shared
 * scroll reveal. The header's "Software & Apps" link points at the section id.
 */
@Component({
  selector: 'app-home-software',
  imports: [RouterLink, Reveal],
  templateUrl: './software.html',
  styleUrl: './software.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeSoftware {
  private readonly lang = inject(LangService);

  readonly text = sectionText({ de: softwareDe, en: softwareEn, tr: softwareTr });

  /** In-app path of the page that tells the whole of software and apps, the link under the cards. */
  readonly pagePath = computed(() => pagePathFor(SOFTWARE_PAGE_KEY, this.lang.current()));
}
