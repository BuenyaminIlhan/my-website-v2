import { ChangeDetectionStrategy, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { SITE_CONFIG } from '../config/site.config';
import { urlPathsFor } from '../i18n/route-map';

/**
 * The privacy policy of softlyx.tr (KVKK Aydınlatma Metni), under Turkish law. A document of
 * its own, not a translation of the German Datenschutzerklärung, so it has its own component.
 */
@Component({
  selector: 'app-privacy-policy-tr',
  imports: [RouterLink],
  templateUrl: './privacy-policy-tr.html',
  styleUrl: './privacy-policy.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrivacyPolicyTr {
  readonly lang = inject(LangService);
  /** The one address the site names; the legal pages must never drift from it. */
  readonly siteEmail = SITE_CONFIG.email;
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const t = this.lang.t();
      this.seo.update({
        title: t.meta.privacyTitle,
        description: t.meta.privacyDesc,
        lang: this.lang.current(),
        paths: urlPathsFor('privacy'),
      });
    });
  }
}
