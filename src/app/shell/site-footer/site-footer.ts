import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../services/lang.service';
import { SITE_CONFIG } from '../../config/site.config';
import { sectionText } from '../../i18n/sections/section-text';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { PageKey, slugFor } from '../../i18n/route-map';

/** One page link of the footer; `path` is an in-app path. */
interface FooterLink {
  label: string;
  path: string;
}

/** A labelled group of page links. `id` names the heading the navigation points at. */
interface FooterGroup {
  id: string;
  title: string;
  links: FooterLink[];
}

/**
 * Footer of the new look: wordmark, one calm line, the privacy note and every page
 * link of the current footer, grouped. Page links only; contact lives in the
 * contact section, so no mail address and no profiles on other platforms here.
 */
@Component({
  selector: 'app-site-footer',
  imports: [RouterLink],
  templateUrl: './site-footer.html',
  styleUrl: './site-footer.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooter {
  private readonly lang = inject(LangService);

  readonly text = sectionText({ de: shellDe, en: shellEn });

  /** Address of the Turkish site (own domain). A signal so specs can render both states. */
  readonly turkishSiteUrl = signal<string>(SITE_CONFIG.turkishSiteUrl);

  /** Only pages that exist in the current language get a link (the route map decides). */
  private exists(key: PageKey): boolean {
    return slugFor(key, this.lang.current()) !== undefined;
  }

  private readonly groups = computed<FooterGroup[]>(() => {
    const t = this.lang.t();
    const text = this.text().footer;
    const services: FooterLink[] = [
      { label: text.software, path: this.lang.pagePath('software-und-apps') },
      ...t.offers.items.map(item => ({ label: item.title, path: this.lang.pagePath(item.slug) })),
    ];
    const craftsmen = t.footer.craftsmenLink;
    if (this.exists('website-fuer-handwerker') && craftsmen) {
      services.push({ label: craftsmen, path: this.lang.pagePath('website-fuer-handwerker') });
    }
    const more: FooterLink[] = this.exists('blog')
      ? [{ label: text.guide, path: this.lang.pagePath('blog') }]
      : [];
    return [
      { id: 'ftr-services', title: text.servicesGroup, links: services },
      { id: 'ftr-more', title: text.moreGroup, links: more },
      {
        id: 'ftr-legal',
        title: text.legalGroup,
        links: [
          { label: t.footer.legal, path: this.lang.pagePath('legal') },
          { label: t.footer.privacy, path: this.lang.pagePath('privacy') },
        ],
      },
    ];
  });

  /** The "more" group also carries the Turkish site, so it stays when it has only that. */
  readonly visibleGroups = computed(() =>
    this.groups().filter(g => g.links.length > 0 || (g.id === 'ftr-more' && this.turkishSiteUrl() !== '')),
  );
}
