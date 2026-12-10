import { Route, Routes } from '@angular/router';
import { Lang } from './i18n/translations';
import { langGuard } from './i18n/lang.guard';
import { PageKey, requiredSlug, slugFor } from './i18n/route-map';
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
 * Solution pages: one template (solution-page) that renders the texts of the page key.
 * The texts are registered in solution-page.ts; this list only says which keys get a
 * route, so the template stays out of the main bundle.
 */
const SOLUTION_KEYS = ['anfrage-assistent'] as const;

function solutionRoute(key: PageKey, lang: Lang): Route {
  return {
    path: requiredSlug(key, lang),
    data: { lang, pageKey: key },
    canActivate: [langGuard],
    loadComponent: () => import('./solution-page/solution-page').then(m => m.SolutionPage),
  };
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
    {
      path: requiredSlug('legal', lang),
      data: { lang, pageKey: 'legal' },
      canActivate: [langGuard],
      loadComponent: () => import('./legal-notice/legal-notice').then(m => m.LegalNotice),
    },
    {
      path: requiredSlug('privacy', lang),
      data: { lang, pageKey: 'privacy' },
      canActivate: [langGuard],
      loadComponent: () => import('./privacy-policy/privacy-policy').then(m => m.PrivacyPolicy),
    },
    ...SERVICE_KEYS.map(key => serviceRoute(key, requiredSlug(key, lang), lang)),
    ...SOLUTION_KEYS.map(key => solutionRoute(key, lang)),
    {
      path: requiredSlug('digital-check', lang),
      data: { lang, pageKey: 'digital-check' },
      canActivate: [langGuard],
      loadComponent: () => import('./digital-check-page/digital-check-page').then(m => m.DigitalCheckPage),
    },
    {
      path: requiredSlug('software-und-apps', lang),
      data: { lang, pageKey: 'software-und-apps' },
      canActivate: [langGuard],
      loadComponent: () => import('./software-page/software-page').then(m => m.SoftwarePage),
    },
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
    ...articlesFor(lang).map(article => ({
      path: blogSlug + '/' + article.slugs[lang],
      data: { lang, pageKey: 'blog', articleId: article.id },
      canActivate: [langGuard],
      loadComponent: () => import('./blog/blog-article').then(m => m.BlogArticlePage),
    })),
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
    ...blogRoutes(lang),
    ...notFoundRoutes(lang),
  ];
}

export const routes: Routes = [
  { path: 'en', children: localeRoutes('en') },
  // No 'tr' tree: the Turkish site has its own domain, /tr/... is redirected by the web server.
  // German is the unprefixed default tree; its '**' catch-all must come last.
  ...localeRoutes('de'),
];
