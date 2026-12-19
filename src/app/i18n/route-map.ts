import routesJson from './routes.json';
import blogRegistry from '../blog/blog-registry.json';
import { ALL_LOCALES, Lang } from './translations';
import { SITE_CONFIG } from '../config/site.config';
import { siteOf } from '../config/sites';

export type PageKey = keyof typeof routesJson.pages;

/** Keys of the pages that code links to by name: one constant each, never a literal. */
export const SOFTWARE_PAGE_KEY = 'software-und-apps' satisfies PageKey;
export const DIGITAL_CHECK_KEY = 'digital-check' satisfies PageKey;
export const ENQUIRY_ASSISTANT_KEY = 'anfrage-assistent' satisfies PageKey;
export const OFFICE_ASSISTANT_KEY = 'buero-assistent' satisfies PageKey;
export const KNOWLEDGE_ASSISTANT_KEY = 'wissens-assistent' satisfies PageKey;
export const REFERENCES_PAGE_KEY = 'referenzen' satisfies PageKey;
export const ORDER_PAGE_KEY = 'auftrag-ohne-zettel' satisfies PageKey;
export const QUOTE_PAGE_KEY = 'angebot-aus-sprachnotiz' satisfies PageKey;
export const OPERATION_PAGE_KEY = 'betrieb-und-sichtbarkeit' satisfies PageKey;
export const CASE_HAUSVIO_KEY = 'referenz-hausvio' satisfies PageKey;
export const SCENE_PAGE_KEY = 'szene' satisfies PageKey;

/**
 * The pages for the places Softlyx works in on softlyx.de, German only (SEO brief of
 * 2026-12-18). They mirror the service area of the Google Business Profile; the footer
 * links all of them.
 */
export const AREA_PAGE_KEYS = [
  'software-handwerk-siegburg',
  'software-handwerk-bonn',
  'software-handwerk-koeln',
  'software-handwerk-sankt-augustin',
] as const satisfies readonly PageKey[];

export type AreaPageKey = (typeof AREA_PAGE_KEYS)[number];

/**
 * The city pages of softlyx.tr, Turkish only. Key = slug, as in area-places.tr.ts; Manisa
 * and İzmir keep the addresses of the former Turkish site.
 */
export const AREA_PAGE_KEYS_TR = [
  'manisa-web-tasarim',
  'izmir-web-tasarim',
  'denizli-yazilim-firmasi',
  'usak-yazilim-firmasi',
  'afyon-yazilim-firmasi',
  'bursa-yazilim-firmasi',
  'balikesir-yazilim-firmasi',
] as const satisfies readonly PageKey[];

export type AreaPageKeyTr = (typeof AREA_PAGE_KEYS_TR)[number];

/** Every city page of both sites; each exists in one language only. */
export const ALL_AREA_PAGE_KEYS: readonly (AreaPageKey | AreaPageKeyTr)[] = [...AREA_PAGE_KEYS, ...AREA_PAGE_KEYS_TR];

/** The release switches of the site, as features.json writes them. */
export type FeatureSwitches = Readonly<Record<string, boolean>>;

/**
 * Whether a page is part of the site at the moment. A page listed under "flagged" in
 * routes.json exists only while at least one of its switches is on; every other page
 * always exists. The route tree and scripts/generate-sitemap.mjs ask the same question.
 */
export function isPageEnabled(key: PageKey, features: FeatureSwitches = SITE_CONFIG.features): boolean {
  const flags = (routesJson.flagged as Record<string, string[] | undefined>)[key];
  return flags === undefined || flags.some(flag => features[flag] === true);
}

/**
 * Pages that exist but are closed to search engines: the page sets noindex, and
 * scripts/generate-sitemap.mjs leaves them out (it reads the same "noindex" list).
 * JSON has no comments, so the reason lives here: today the list holds the recording route "szene" (it is
 * a camera stand for the videos, not a page for visitors). It once held
 * the preview of the new home page until that became the home page; the mechanism
 * stays for the next page that must exist without being found.
 */
export function isNoindex(key: PageKey): boolean {
  return routesJson.noindex.includes(key);
}

/** URL slug of a page in a locale, undefined if the page does not exist there (e.g. blog in en). */
export function slugFor(key: PageKey, lang: Lang): string | undefined {
  // Some keys come from route data or text objects and are only cast to PageKey (the
  // service and solution pages read theirs from the route): an unknown key must give
  // undefined, so the caller decides, not throw.
  const page = routesJson.pages[key] as Partial<Record<Lang, string>> | undefined;
  return page?.[lang];
}

/**
 * Slug of a page that exists in every locale. A missing entry is a routing bug in
 * routes.json, not a runtime case — failing here beats shipping a broken route tree.
 */
export function requiredSlug(key: PageKey, lang: Lang): string {
  const slug = slugFor(key, lang);
  if (slug === undefined) throw new Error(`routes.json has no "${key}" slug for locale "${lang}"`);
  return slug;
}

/**
 * URL path (relative to the root of the language's site, no leading slash) of a page in a
 * locale. The default language of a site has no prefix: '' = German home on softlyx.de,
 * 'en' = English home, 'en/website-development', '' = Turkish home on softlyx.tr, 'kunye', …
 */
export function urlPathFor(key: PageKey, lang: Lang): string | undefined {
  const slug = slugFor(key, lang);
  if (slug === undefined) return undefined;
  const prefix = lang === siteOf(lang).defaultLocale ? '' : lang;
  return [prefix, slug].filter(Boolean).join('/');
}

/**
 * Absolute URL of a path, always closed by exactly one slash — the only form this
 * site serves. Every page is prerendered into its own directory, so Apache's
 * DirectorySlash answers `/blog` with a 301 to `/blog/` (measured 2026-09-10; only
 * the root already ends in a slash). A canonical, hreflang or JSON-LD URL without
 * the slash therefore names an address that never answers 200.
 *
 * Every absolute URL of an own page goes through here. It used to be built in three
 * places, and the third one was missed when the slash was introduced — that is the
 * reason this function exists rather than a local helper per caller.
 *
 * The paths above carry no slash at either end, but this is the single owner of the
 * rule and public, so it normalises rather than trusting its callers: a stray slash
 * on either side is stripped instead of doubled.
 *
 * Without a language the path is on the site being built. With one it is on the site of
 * that language: hreflang links point across both domains (softlyx.de and softlyx.tr).
 */
export function absoluteUrl(path: string, lang?: Lang): string {
  const base = lang === undefined ? SITE_CONFIG.baseUrl : siteOf(lang).baseUrl;
  const trimmed = path.replace(/^\/+|\/+$/g, '');
  return trimmed ? `${base}/${trimmed}/` : `${base}/`;
}

/**
 * In-app path of a page in a locale ('/legal-notice', '/en/software-and-apps'), or null
 * where the page does not exist in that locale. The one way to build a link to a page:
 * a link bound to null renders without an address, so a missing page is never quietly
 * replaced by a home page (for English, '/' would even be the German one).
 */
export function pagePathFor(key: PageKey, lang: Lang): string | null {
  const path = urlPathFor(key, lang);
  return path === undefined ? null : '/' + path;
}

/**
 * In-app path of a page that must exist in the locale; throws where it does not. For a
 * link the site cannot do without (the home page), where a quiet fallback to another
 * page would hide the wiring bug.
 */
export function requiredPagePath(key: PageKey, lang: Lang): string {
  const path = pagePathFor(key, lang);
  if (path === null) throw new Error(`routes.json has no "${key}" page for locale "${lang}"`);
  return path;
}

/**
 * The page that replaces another while a switch is on (routes.json "redirected"), or
 * undefined. softlyx.de answers the old German address with a 301 to it.
 */
function redirectTargetOf(key: PageKey, features: FeatureSwitches): PageKey | undefined {
  const redirected = routesJson.redirected as Record<string, Record<string, PageKey>>;
  for (const [flag, moves] of Object.entries(redirected)) {
    if (features[flag] === true && moves[key] !== undefined) return moves[key];
  }
  return undefined;
}

/**
 * URL paths of a page in every locale where it exists, on both sites — input for canonical
 * and hreflang. Each path is relative to the root of its language's site. While a switch
 * redirects the German address away, hreflang "de" names the replacement instead of the
 * address that only answers with a redirect.
 */
export function urlPathsFor(key: PageKey, features: FeatureSwitches = SITE_CONFIG.features): Partial<Record<Lang, string>> {
  const paths: Partial<Record<Lang, string>> = {};
  for (const lang of ALL_LOCALES) {
    const p = urlPathFor(key, lang);
    if (p !== undefined) paths[lang] = p;
  }
  const target = redirectTargetOf(key, features);
  const targetDe = target === undefined ? undefined : urlPathFor(target, 'de');
  if (targetDe !== undefined && paths.de !== undefined) paths.de = targetDe;
  return paths;
}

export function blogArticleUrlPath(articleId: string, lang: Lang): string | undefined {
  const entry = blogRegistry.articles.find(a => a.id === articleId);
  const slug = entry ? (entry.slugs as Partial<Record<Lang, string>>)[lang] : undefined;
  const blogBase = urlPathFor('blog', lang);
  if (slug === undefined || blogBase === undefined) return undefined;
  return blogBase + '/' + slug;
}

/**
 * Path of a blog article inside the route tree of its locale ('blog/<slug>', no locale
 * prefix, no leading slash), as the router's `path` wants it. Undefined where the article
 * has no version in that locale.
 */
export function blogArticleRoutePath(articleId: string, lang: Lang): string | undefined {
  const entry = blogRegistry.articles.find(a => a.id === articleId);
  const slug = entry ? (entry.slugs as Partial<Record<Lang, string>>)[lang] : undefined;
  const blogSlug = slugFor('blog', lang);
  return slug === undefined || blogSlug === undefined ? undefined : `${blogSlug}/${slug}`;
}

/**
 * In-app path of a blog article with its leading slash ('/blog/…'), or null where the
 * article does not exist in that locale: a link bound to null renders without an
 * address, it never becomes '/undefined'.
 */
export function blogArticlePagePath(articleId: string, lang: Lang): string | null {
  const path = blogArticleUrlPath(articleId, lang);
  return path === undefined ? null : '/' + path;
}

export function blogArticleUrlPaths(articleId: string): Partial<Record<Lang, string>> {
  const paths: Partial<Record<Lang, string>> = {};
  for (const lang of ALL_LOCALES) {
    const p = blogArticleUrlPath(articleId, lang);
    if (p !== undefined) paths[lang] = p;
  }
  return paths;
}
