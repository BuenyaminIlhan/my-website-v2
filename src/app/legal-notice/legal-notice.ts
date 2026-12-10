import { ChangeDetectionStrategy, Component, inject, effect } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { requiredPagePath, urlPathsFor } from '../i18n/route-map';

@Component({
  selector: 'app-legal-notice',
  imports: [RouterLink],
  templateUrl: './legal-notice.html',
  styleUrl: './legal-notice.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalNotice {
  lang = inject(LangService);
  /** The German text is the legally binding one; the translation links to it. */
  readonly germanPath = requiredPagePath('legal', 'de');
  private seo = inject(SeoService);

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
