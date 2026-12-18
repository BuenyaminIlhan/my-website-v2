import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { SITE_CONFIG } from '../config/site.config';
import { requiredPagePath, urlPathsFor } from '../i18n/route-map';

/**
 * The legal notice of softlyx.tr (Künye), under Turkish law. A document of its own, not a
 * translation of the German Impressum, so it has its own component and template.
 */
@Component({
  selector: 'app-legal-notice-tr',
  imports: [RouterLink],
  templateUrl: './legal-notice-tr.html',
  styleUrl: './legal-notice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNoticeTr {
  readonly lang = inject(LangService);
  /** The one address the site names; the legal pages must never drift from it. */
  readonly siteEmail = SITE_CONFIG.email;
  readonly privacyPath = requiredPagePath('privacy', 'tr');
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const t = this.lang.t();
      this.seo.update({
        title: t.meta.legalTitle,
        description: t.meta.legalDesc,
        lang: this.lang.current(),
        paths: urlPathsFor('legal'),
      });
    });
  }
}
