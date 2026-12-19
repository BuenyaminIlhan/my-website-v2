import { ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { Lang } from '../i18n/translations';
import { CASE_HAUSVIO_KEY, urlPathsFor } from '../i18n/route-map';
import { buildServiceGraph } from '../i18n/jsonld';
import { Reveal } from '../motion/reveal/reveal';
import { caseHausvioDe } from '../i18n/sections/case-hausvio.de';
import { caseHausvioTr } from '../i18n/sections/case-hausvio.tr';

/**
 * The case study /referenzen/hausvio (concept of 2026-12-19, section 5): the proof that
 * Softlyx takes a piece of software from the first draft to running operation with payment.
 * Shown while features.positioningV2 or features.caseHausvio is on. Only proven figures; the
 * structured data is the plain service graph, never a rating of the own company.
 */
@Component({
  selector: 'app-case-page',
  imports: [RouterLink, Reveal],
  templateUrl: './case-page.html',
  styleUrl: '../solution-page/solution-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CasePage {
  protected readonly lang = inject(LangService);
  private readonly seo = inject(SeoService);
  readonly text = computed(() => (this.lang.current() === 'tr' ? caseHausvioTr : caseHausvioDe));

  constructor() {
    effect(() => this.writeHead(this.lang.current()));
    inject(DestroyRef).onDestroy(() => this.seo.clearJsonLd());
  }

  private writeHead(lang: Lang): void {
    const text = this.text();
    this.seo.update({ title: text.metaTitle, description: text.metaDescription, lang, paths: urlPathsFor(CASE_HAUSVIO_KEY) });
    this.seo.setJsonLd(buildServiceGraph(lang, CASE_HAUSVIO_KEY, { name: text.h1, description: text.metaDescription }));
  }
}
