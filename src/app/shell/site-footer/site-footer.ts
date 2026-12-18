import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LangService } from '../../services/lang.service';
import { SITE_CONFIG } from '../../config/site.config';
import { sectionText } from '../../i18n/sections/section-text';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { shellTr } from '../../i18n/sections/shell.tr';
import { ALL_AREA_PAGE_KEYS, PageKey, REFERENCES_PAGE_KEY, SOFTWARE_PAGE_KEY } from '../../i18n/route-map';
import { AREA_PLACES_DE } from '../../i18n/sections/area-places.de';
import { AREA_PLACES_TR } from '../../i18n/sections/area-places.tr';
import type { Lang } from '../../i18n/translations';
import { MotionPause } from '../../motion/motion-pause';

/** The place of every city page of both sites, by page key: the footer link names it. */
const AREA_PLACES: Readonly<Record<string, string>> = { ...AREA_PLACES_DE, ...AREA_PLACES_TR };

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
 * Footer of the new look: wordmark, one calm line, the privacy note, the switch that
 * pauses all motion on the site, and every page link of the current footer, grouped.
 * Page links only; contact lives in the contact section, so no mail address and no
 * profiles on other platforms here.
 *
 * The motion switch is one button whose label says what a press does ("pause" or
 * "resume"), without aria-pressed. It stays when the system already reduces motion:
 * hiding it after hydration would change the footer under the visitor, and the
 * system setting can change while the page is open.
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
  protected readonly motion = inject(MotionPause);

  readonly text = sectionText({ de: shellDe, en: shellEn, tr: shellTr });

  /**
   * The other country site (softlyx.tr from softlyx.de, softlyx.de from softlyx.tr): its home
   * page and language. A signal so specs can render every state; null hides the link.
   */
  readonly countrySite = signal<{ url: string; lang: Lang } | null>(SITE_CONFIG.countrySite);

  /** A link to a page, or none where the page does not exist in the current language. */
  private link(label: string | undefined, key: PageKey): FooterLink[] {
    const path = this.lang.pagePath(key);
    return label && path !== null ? [{ label, path }] : [];
  }

  private readonly groups = computed<FooterGroup[]>(() => {
    const t = this.lang.t();
    const text = this.text().footer;
    const services: FooterLink[] = [
      ...this.link(text.software, SOFTWARE_PAGE_KEY),
      // Offer slugs are page keys; the offer type keeps them as plain strings.
      ...t.offers.items.flatMap(item => this.link(item.title, item.slug as PageKey)),
      ...this.link(t.footer.craftsmenLink, 'website-fuer-handwerker'),
    ];
    return [
      { id: 'ftr-services', title: text.servicesGroup, links: services },
      { id: 'ftr-more', title: text.moreGroup, links: [...this.link(text.references, REFERENCES_PAGE_KEY), ...this.link(text.guide, 'blog')] },
      // The places of the current language only: in English there are none, so the group is hidden.
      { id: 'ftr-area', title: text.areaGroup, links: ALL_AREA_PAGE_KEYS.flatMap(key => this.link(AREA_PLACES[key], key)) },
      {
        id: 'ftr-legal',
        title: text.legalGroup,
        links: [...this.link(t.footer.legal, 'legal'), ...this.link(t.footer.privacy, 'privacy')],
      },
    ];
  });

  /** The "more" group also carries the other country site, so it stays when it has only that. */
  readonly visibleGroups = computed(() =>
    this.groups().filter(g => g.links.length > 0 || (g.id === 'ftr-more' && this.countrySite() !== null)),
  );
}
