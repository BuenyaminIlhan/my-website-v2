import { ChangeDetectionStrategy, Component, inject, effect, OnDestroy } from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { LangService } from '../services/lang.service';
import { SeoService } from '../services/seo.service';
import { PresetState, presetState } from '../contact-wizard/form-preset';
import { urlPathsFor, PageKey, blogArticleUrlPath, homePathFor } from '../i18n/route-map';
import { ContentLink, ProjectTypeKey, ServicePageContent } from '../i18n/translations';
import { buildServicePageGraph } from '../i18n/jsonld';

/** Maps service content keys to the wizard's project-type keys for prefilling. */
const PROJECT_TYPE_BY_SLUG: Record<string, ProjectTypeKey> = {
  'website-erstellen-lassen': 'website',
  'web-app-entwicklung': 'webApp',
  'website-optimierung': 'optimization',
  'sorglos-paket': 'maintenance',
  'website-fuer-handwerker': 'website',
};

/**
 * Navigation state for the link to the enquiry form from the page of a service: the kind
 * of project the page is about, or undefined (nothing chosen) for one the form lacks.
 */
export function contactPresetFor(slug: string): PresetState | undefined {
  const type = PROJECT_TYPE_BY_SLUG[slug];
  return type === undefined ? undefined : presetState(type);
}

@Component({
  selector: 'app-service-page',
  imports: [RouterLink],
  templateUrl: './service-page.html',
  styleUrl: './service-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ServicePage implements OnDestroy {
  lang = inject(LangService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);

  slug = this.route.snapshot.data['slug'] as string;

  /** Navigation state of the main action: the enquiry form starts with this page's kind. */
  readonly contactPreset = contactPresetFor(this.slug);

  /** Undefined where the locale has no such page — the craftsmen page exists in German only. */
  content = (): ServicePageContent | undefined => this.lang.t().servicePages[this.slug];

  constructor() {
    effect(() => {
      const page = this.content();
      const lang = this.lang.current();
      // A page that exists in some locales only (the craftsmen page) has no content in
      // the others. The language switch applies the new locale while this page is still
      // mounted; the head must then stay as it is until the next page writes its own.
      if (page === undefined) return;
      this.seo.update({
        title: page.metaTitle,
        description: page.metaDescription,
        lang,
        paths: urlPathsFor(this.slug as PageKey),
      });
      this.seo.setJsonLd(buildServicePageGraph(lang, this.slug as PageKey, page));
    });
  }

  ngOnDestroy() {
    this.seo.clearJsonLd();
  }

  /** In-app address of a content link: a page of routes.json or a blog article. */
  linkPath(link: ContentLink): string | null {
    if (link.page !== undefined) return this.lang.pagePath(link.page);
    const lang = this.lang.current();
    const article = blogArticleUrlPath(link.article, lang);
    if (article !== undefined) return '/' + article;
    // An article without a version in this locale falls back to the blog index, or, on
    // purpose, to the home page of the same locale where it has no blog at all (English).
    return this.lang.pagePath('blog') ?? '/' + homePathFor(lang);
  }

  /**
   * The back link without its leading arrow. The arrow is drawn on its own and hidden from
   * screen readers; the visible words stay exactly those of the content.
   */
  overviewLabel(page: ServicePageContent): string {
    return page.overviewLink.replace(/^←\s*/, '');
  }
}
