import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { Lang, SUPPORTED_LOCALES } from '../i18n/translations';
import { absoluteUrl } from '../i18n/route-map';
import { SITE_CONFIG } from '../config/site.config';

const OG_LOCALES: Record<Lang, string> = { de: 'de_DE', en: 'en_US', tr: 'tr_TR' };

/**
 * The share card per language: the claim on it is written out, so each language has its own.
 * Turkish has no card of its own yet and shows the German one (plan of 2026-12-18).
 */
const OG_IMAGE_PATHS: Record<Lang, string> = {
  de: '/assets/img/og-softlyx.png',
  en: '/assets/img/og-softlyx-en.png',
  tr: '/assets/img/og-softlyx.png',
};

/** What the share card shows, for people who cannot see it: the German card says the German claim. */
const OG_IMAGE_ALT: Record<Lang, string> = {
  de: 'Softlyx: Software, die mitdenkt. Damit im Büro nichts mehr liegen bleibt.',
  en: 'Softlyx: software that thinks ahead. So nothing piles up in the office.',
  tr: 'Softlyx: Software, die mitdenkt. Damit im Büro nichts mehr liegen bleibt.',
};

/** Default share image (og:image) of a language, also the image of article structured data. */
export function defaultOgImage(lang: Lang): string {
  return SITE_CONFIG.baseUrl + OG_IMAGE_PATHS[lang];
}

export interface SeoPageInfo {
  title: string;
  description: string;
  /** Language of the current page — drives og:locale and hreflang bookkeeping. */
  lang: Lang;
  /**
   * URL path per locale (relative to the root of that locale's site, no leading slash;
   * '' = root), only for locales where the page exists, on both sites. Drives canonical
   * and the hreflang alternates, which point across softlyx.de and softlyx.tr.
   */
  paths: Partial<Record<Lang, string>>;
  ogImage?: string;
  /**
   * Closes the page to search engines (robots noindex, nofollow). Every update() sets or
   * removes the tag, so a visitor moving from such a page to a normal one in the same
   * session does not carry it along.
   */
  noindex?: boolean;
}

/**
 * JSON for a <script> element. JSON.stringify leaves "<" alone, so a text with
 * "</script>" would end the element and what follows would be parsed as markup. The
 * three characters are written as \u escapes, which JSON.parse reads back unchanged.
 */
function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

/**
 * The page x-default points to: the German original where there is one, otherwise the
 * page itself (a city page of softlyx.tr exists in Turkish only). Nothing where the page
 * has no address in its own language either.
 */
export function xDefaultOf(paths: Partial<Record<Lang, string>>, current: Lang): { lang: Lang; path: string } | null {
  if (paths.de !== undefined) return { lang: 'de', path: paths.de };
  const own = paths[current];
  return own === undefined ? null : { lang: current, path: own };
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private meta = inject(Meta);
  private title = inject(Title);
  private document = inject(DOCUMENT);

  private setImageAlt(alt: string | null) {
    const tags = [{ property: 'og:image:alt' }, { name: 'twitter:image:alt' }] as const;
    for (const tag of tags) {
      const [key, value] = Object.entries(tag)[0];
      if (alt) this.meta.updateTag({ ...tag, content: alt });
      else this.meta.removeTag(`${key}="${value}"`);
    }
  }

  update(info: SeoPageInfo) {
    const currentPath = info.paths[info.lang] ?? '';
    const url = absoluteUrl(currentPath);
    const image = info.ogImage ?? defaultOgImage(info.lang);

    this.title.setTitle(info.title);
    this.meta.updateTag({ name: 'description', content: info.description });
    this.meta.updateTag({ property: 'og:title', content: info.title });
    this.meta.updateTag({ property: 'og:description', content: info.description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:locale', content: OG_LOCALES[info.lang] });
    this.meta.updateTag({ name: 'twitter:title', content: info.title });
    this.meta.updateTag({ name: 'twitter:description', content: info.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    // The description belongs to the card: under a page's own image it would be wrong.
    this.setImageAlt(info.ogImage ? null : OG_IMAGE_ALT[info.lang]);

    // og:locale:alternate — replace the whole set, Meta.updateTag can't handle multiples.
    this.document.head
      .querySelectorAll('meta[property="og:locale:alternate"]')
      .forEach(el => el.remove());
    // Only the languages of this site: the card of a page on the other domain is not this page's.
    for (const [lang] of this.entries(info.paths)) {
      if (lang === info.lang || !SUPPORTED_LOCALES.includes(lang)) continue;
      this.meta.addTag({ property: 'og:locale:alternate', content: OG_LOCALES[lang] });
    }

    const canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical) canonical.href = url;

    this.setHreflang(info.paths, info.lang);
    this.setRobots(info.noindex ?? false);
  }

  private setRobots(noindex: boolean) {
    if (noindex) this.meta.updateTag({ name: 'robots', content: 'noindex, nofollow' });
    else this.meta.removeTag('name="robots"');
  }

  private setHreflang(paths: Partial<Record<Lang, string>>, current: Lang) {
    this.document.head
      .querySelectorAll('link[rel="alternate"][hreflang]')
      .forEach(el => el.remove());
    const add = (hreflang: string, href: string) => {
      const link = this.document.createElement('link');
      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', hreflang);
      link.setAttribute('href', href);
      this.document.head.appendChild(link);
    };
    for (const [lang, path] of this.entries(paths)) add(lang, absoluteUrl(path, lang));
    const fallback = xDefaultOf(paths, current);
    if (fallback) add('x-default', absoluteUrl(fallback.path, fallback.lang));
  }

  private entries(paths: Partial<Record<Lang, string>>): [Lang, string][] {
    return Object.entries(paths) as [Lang, string][];
  }

  /** Injects page-specific JSON-LD (e.g. BlogPosting). One slot: a new call replaces the previous script. */
  setJsonLd(data: object) {
    this.clearJsonLd();
    const script = this.document.createElement('script');
    script.id = 'page-jsonld';
    script.type = 'application/ld+json';
    script.textContent = serializeJsonLd(data);
    this.document.head.appendChild(script);
  }

  clearJsonLd() {
    this.document.getElementById('page-jsonld')?.remove();
  }
}
