import { Injectable, signal, computed, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Lang, LangTranslations, SUPPORTED_LOCALES } from '../i18n/translations';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { tr } from '../i18n/tr';
import { PageKey, blogArticlePagePath, pagePathFor, requiredPagePath } from '../i18n/route-map';
import { newHomePath } from '../i18n/new-home';

export type { Lang, LangTranslations, OfferItem, ServicePageContent } from '../i18n/translations';

const translations: Record<Lang, LangTranslations> = { de, en, tr };

/** Where the visitor currently is, in locale-independent terms — set by the langGuard. */
interface RouteContext {
  pageKey: PageKey;
  articleId?: string;
}

@Injectable({ providedIn: 'root' })
export class LangService {
  private document = inject(DOCUMENT);

  readonly locales = SUPPORTED_LOCALES;
  /**
   * Starts in the language the page declares. A prerendered page already carries the
   * right <html lang>, and the header and footer render in the browser before the
   * router has run the langGuard: starting German there showed German menu texts on
   * an English page for a moment.
   */
  readonly current = signal<Lang>(this.declaredLang());
  readonly t = computed<LangTranslations>(() => translations[this.current()]);

  private readonly routeCtx = signal<RouteContext | null>(null);
  /** The page key of the current route, null before the first navigation. */
  readonly pageKey = computed<PageKey | null>(() => this.routeCtx()?.pageKey ?? null);

  private declaredLang(): Lang {
    const declared = this.document.documentElement.getAttribute('lang');
    // A page without a known language falls back to the language at the root of this site.
    return SUPPORTED_LOCALES.find(locale => locale === declared) ?? SUPPORTED_LOCALES[0];
  }

  /** Called by the langGuard on every navigation. The URL is the source of truth for the language. */
  applyRoute(lang: Lang, pageKey: PageKey, articleId?: string) {
    this.routeCtx.set({ pageKey, articleId });
    if (this.current() !== lang) this.current.set(lang);
    // Imperative so the prerendered HTML of every locale carries the right <html lang>.
    this.document.documentElement.setAttribute('lang', lang);
    this.setManifest(lang);
  }

  /**
   * index.html ships the German manifest for every prerendered route; point each
   * locale at its own so an installed PWA gets the right name and start URL.
   */
  private setManifest(lang: Lang) {
    const link = this.document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
    link?.setAttribute('href', lang === 'de' ? 'manifest.json' : `manifest.${lang}.json`);
  }

  /** In-app path of the home page in the current locale: the one way templates link to it. */
  homePath(): string {
    return newHomePath(this.current());
  }

  /** In-app path of a page in the current locale, null where it does not exist (see pagePathFor). */
  pagePath(key: PageKey): string | null {
    return pagePathFor(key, this.current());
  }

  /** In-app path of the current page in a locale, or that locale's home where the page does not exist. */
  pathIn(target: Lang): string {
    const ctx = this.routeCtx();
    let path: string | null = null;
    if (ctx?.articleId) path = blogArticlePagePath(ctx.articleId, target);
    else if (ctx) path = pagePathFor(ctx.pageKey, target);
    return path ?? requiredPagePath('home', target);
  }
}
