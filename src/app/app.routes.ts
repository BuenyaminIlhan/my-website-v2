import { Route, Routes } from '@angular/router';
import { Lang, SUPPORTED_LOCALES } from './i18n/translations';
import { siteOf } from './config/sites';
import { langGuard } from './i18n/lang.guard';
import {
  ALL_AREA_PAGE_KEYS, DIGITAL_CHECK_KEY, ENQUIRY_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, PageKey, REFERENCES_PAGE_KEY,
  SOFTWARE_PAGE_KEY, blogArticleRoutePath, requiredSlug, slugFor,
} from './i18n/route-map';
import { articlesFor } from './blog/blog-data';

const SERVICE_KEYS = [
  'website-erstellen-lassen',
  'web-app-entwicklung',
  'website-optimierung',
  'sorglos-paket',
] as const;

/**
 * Service pages that exist in some locales only (today: a German landing page for local
 * German searches). Like the blog, a locale without a slug simply gets no route.
 */
const LOCAL_SERVICE_KEYS = ['website-fuer-handwerker'] as const;

/** One service page route — shared by both lists, so they cannot drift apart. */
function serviceRoute(key: PageKey, path: string, lang: Lang): Route {
  return {
    path,
    data: { lang, pageKey: key, slug: key },
    canActivate: [langGuard],
    loadComponent: () => import('./service-page/service-page').then(m => m.ServicePage),
  };
}

/**
 * A page of the new look that exists in every locale: its slug from the route map, its
 * key for the page and the langGuard, its component loaded lazily. Solution pages, the
 * digital check and the software page share this one form.
 */
function pageRoute(key: PageKey, lang: Lang, load: NonNullable<Route['loadComponent']>): Route {
  return { path: requiredSlug(key, lang), data: { lang, pageKey: key }, canActivate: [langGuard], loadComponent: load };
}

/**
 * Solution pages: one template (solution-page) that renders the texts of the page key.
 * The texts are registered in solution-page.ts; this list only says which keys get a
 * route, so the template stays out of the main bundle.
 */
const SOLUTION_KEYS = [ENQUIRY_ASSISTANT_KEY, OFFICE_ASSISTANT_KEY, KNOWLEDGE_ASSISTANT_KEY] as const;

const loadSolutionPage = () => import('./solution-page/solution-page').then(m => m.SolutionPage);
const loadDigitalCheckPage = () => import('./digital-check-page/digital-check-page').then(m => m.DigitalCheckPage);
const loadSoftwarePage = () => import('./software-page/software-page').then(m => m.SoftwarePage);
const loadReferencesPage = () => import('./references-page/references-page').then(m => m.ReferencesPage);

/*
 * The legal pages of softlyx.tr are documents of their own under Turkish law (Künye, KVKK
 * Aydınlatma Metni), not translations of the German ones, so they have their own components.
 * Each loader is written inline in its route: the build reads `loadComponent: () => import()`
 * there to put the page's chunks into the prerendered page as modulepreload links.
 */
function legalRoute(lang: Lang): Route {
  const base = { path: requiredSlug('legal', lang), data: { lang, pageKey: 'legal' }, canActivate: [langGuard] };
  return lang === 'tr'
    ? { ...base, loadComponent: () => import('./legal-notice/legal-notice-tr').then(m => m.LegalNoticeTr) }
    : { ...base, loadComponent: () => import('./legal-notice/legal-notice').then(m => m.LegalNotice) };
}

function privacyRoute(lang: Lang): Route {
  const base = { path: requiredSlug('privacy', lang), data: { lang, pageKey: 'privacy' }, canActivate: [langGuard] };
  return lang === 'tr'
    ? { ...base, loadComponent: () => import('./privacy-policy/privacy-policy-tr').then(m => m.PrivacyPolicyTr) }
    : { ...base, loadComponent: () => import('./privacy-policy/privacy-policy').then(m => m.PrivacyPolicy) };
}

const loadAreaPage = () => import('./area-page/area-page').then(m => m.AreaPage);

/** The pages for the places Softlyx works in; each exists in one language, the others get none. */
function areaRoutes(lang: Lang): Routes {
  return ALL_AREA_PAGE_KEYS.flatMap(key => {
    const slug = slugFor(key, lang);
    return slug === undefined ? [] : [{ path: slug, data: { lang, pageKey: key }, canActivate: [langGuard], loadComponent: loadAreaPage }];
  });
}

function localServiceRoutes(lang: Lang): Routes {
  return LOCAL_SERVICE_KEYS.flatMap(key => {
    const slug = slugFor(key, lang);
    return slug === undefined ? [] : [serviceRoute(key, slug, lang)];
  });
}

/** Static pages that exist in every locale. */
function pageRoutes(lang: Lang): Routes {
  return [
    {
      path: requiredSlug('home', lang),
      data: { lang, pageKey: 'home' },
      canActivate: [langGuard],
      loadComponent: () => import('./home/home').then(m => m.Home),
    },
    legalRoute(lang),
    privacyRoute(lang),
    ...SERVICE_KEYS.map(key => serviceRoute(key, requiredSlug(key, lang), lang)),
    ...SOLUTION_KEYS.map(key => pageRoute(key, lang, loadSolutionPage)),
    pageRoute(DIGITAL_CHECK_KEY, lang, loadDigitalCheckPage),
    pageRoute(SOFTWARE_PAGE_KEY, lang, loadSoftwarePage),
    pageRoute(REFERENCES_PAGE_KEY, lang, loadReferencesPage),
  ];
}

/** Blog index plus one static route per article, so prerendering picks them up (outputMode: static). */
function blogRoutes(lang: Lang): Routes {
  const blogSlug = slugFor('blog', lang);
  if (blogSlug === undefined) return [];

  return [
    {
      path: blogSlug,
      data: { lang, pageKey: 'blog' },
      canActivate: [langGuard],
      loadComponent: () => import('./blog/blog-index').then(m => m.BlogIndex),
    },
    ...articlesFor(lang).flatMap(article => {
      const path = blogArticleRoutePath(article.id, lang);
      return path === undefined ? [] : [{
        path,
        data: { lang, pageKey: 'blog', articleId: article.id },
        canActivate: [langGuard],
        loadComponent: () => import('./blog/blog-article').then(m => m.BlogArticlePage),
      }];
    }),
  ];
}

/** The locale's 404 page and its catch-all — must stay last in the tree. */
function notFoundRoutes(lang: Lang): Routes {
  return [
    {
      path: requiredSlug('notFound', lang),
      data: { lang, pageKey: 'notFound' },
      canActivate: [langGuard],
      loadComponent: () => import('./not-found/not-found').then(m => m.NotFound),
    },
    {
      path: '**',
      data: { lang, pageKey: 'notFound' },
      canActivate: [langGuard],
      loadComponent: () => import('./not-found/not-found').then(m => m.NotFound),
    },
  ];
}

/**
 * One route tree per locale. Page titles/meta are set per page via SeoService
 * (they render into the prerendered HTML); slugs come from the route map so
 * each locale gets localized URLs. With outputMode: static every route here
 * is prerendered to its own index.html.
 */
function localeRoutes(lang: Lang): Routes {
  return [
    ...pageRoutes(lang),
    ...localServiceRoutes(lang),
    ...areaRoutes(lang),
    ...blogRoutes(lang),
    ...notFoundRoutes(lang),
  ];
}

/**
 * The route tree of a site: every other language under its prefix, the default language
 * unprefixed and last, because its '**' catch-all must come last. softlyx.de: /en/... and
 * the German tree; softlyx.tr: the Turkish tree only.
 */
export function siteRoutes(locales: readonly Lang[]): Routes {
  const isDefault = (lang: Lang) => siteOf(lang).defaultLocale === lang;
  return [
    ...locales.filter(lang => !isDefault(lang)).map(lang => ({ path: lang, children: localeRoutes(lang) })),
    ...locales.filter(isDefault).flatMap(lang => localeRoutes(lang)),
  ];
}

/** The routes of the site being built (SITE_ID): its languages only. */
export const routes: Routes = siteRoutes(SUPPORTED_LOCALES);
