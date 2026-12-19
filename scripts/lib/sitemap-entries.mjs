/**
 * The entries of a site's sitemap.xml, from the same route map and site list the app uses.
 * Pure functions, so scripts/sitemap-entries.test.mjs can pin them without a build;
 * scripts/generate-sitemap.mjs writes the file and checks it against the build output.
 *
 * The rules mirror src/app/i18n/route-map.ts (urlPathFor, absoluteUrl) and
 * src/app/services/seo.service.ts (hreflang order, x-default): the scripts are plain Node
 * and cannot import the TypeScript helpers, so each side pins the rule for itself.
 */
import { ALL_LOCALES, siteById, siteOfLang } from '../site-config-reader.mjs';
import { redirectTargets } from './feature-redirects.mjs';

/**
 * Absolute URL of a slug in a language, on the site of that language. The default language
 * of a site has no prefix. Trailing slash on every path, the root included, as
 * absoluteUrl() writes it.
 */
export function urlOf(sites, lang, slug) {
  const site = siteOfLang(sites, lang);
  const prefix = lang === site.defaultLocale ? '' : lang;
  const path = [prefix, slug].filter(Boolean).join('/');
  return path ? `${site.baseUrl}/${path}/` : `${site.baseUrl}/`;
}

/**
 * One <url> per language of the built site where the page exists. Each lists every language
 * of the page on both sites, then x-default: the German page, else the page itself.
 */
export function entriesFor(sites, siteId, slugsByLang, meta) {
  const langs = ALL_LOCALES.filter((l) => slugsByLang[l] !== undefined);
  const own = langs.filter((l) => siteById(sites, siteId).locales.includes(l));
  const alternates = langs.map((l) => ({ hreflang: l, href: urlOf(sites, l, slugsByLang[l]) }));
  return own.map((lang) => {
    const fallback = slugsByLang.de !== undefined ? 'de' : lang;
    const xDefault = { hreflang: 'x-default', href: urlOf(sites, fallback, slugsByLang[fallback]) };
    return { loc: urlOf(sites, lang, slugsByLang[lang]), ...meta, alternates: [...alternates, xDefault] };
  });
}

const META = {
  home: { changefreq: 'weekly', priority: '1.0' },
  legal: { changefreq: 'yearly', priority: '0.3' },
  privacy: { changefreq: 'yearly', priority: '0.3' },
  blog: { changefreq: 'weekly', priority: '0.8' },
};
const SERVICE_META = { changefreq: 'monthly', priority: '0.9' };
const ARTICLE_META = { changefreq: 'monthly', priority: '0.7' };

/** The article slugs per language, under the blog of that language; none where there is no blog. */
function articleSlugs(article, blogSlugs) {
  const slugsByLang = {};
  for (const [lang, slug] of Object.entries(article.slugs)) {
    if (blogSlugs[lang] !== undefined) slugsByLang[lang] = `${blogSlugs[lang]}/${slug}`;
  }
  return slugsByLang;
}

/**
 * Whether a page is part of the site: pages under "flagged" in routes.json only while one of
 * their switches is on (isPageEnabled in src/app/i18n/route-map.ts asks the same).
 */
export function pageEnabled(routes, key, features) {
  const flags = routes.flagged?.[key];
  return flags === undefined || flags.some((flag) => features[flag] === true);
}

/**
 * Every entry of the sitemap of a site: the pages of routes.json, then the blog articles.
 * The 404 page, pages closed to search engines (routes.json "noindex") and pages whose
 * switch is off (routes.json "flagged") are left out.
 */
export function sitemapEntries({ routes, registry, sites, siteId, today, features = {} }) {
  const noindex = new Set(routes.noindex ?? []);
  // A page that a switch redirects away on softlyx.de keeps its other languages (en, tr). Its
  // German address is not listed (the redirect needs no entry), and hreflang "de" points to the replacement.
  const targets = redirectTargets({ routes, features });
  const entries = [];
  for (const [key, slugsByLang] of Object.entries(routes.pages)) {
    if (key === 'notFound' || noindex.has(key) || !pageEnabled(routes, key, features)) continue;
    const target = targets[key];
    const slugs = target === undefined ? slugsByLang : { ...slugsByLang, de: routes.pages[target].de };
    const meta = { lastmod: today, ...(META[key] ?? SERVICE_META) };
    const own = entriesFor(sites, siteId, slugs, meta);
    entries.push(...(target === undefined ? own : own.filter((e) => e.loc !== urlOf(sites, 'de', slugs.de))));
  }
  for (const article of registry.articles) {
    const slugs = articleSlugs(article, routes.pages.blog);
    entries.push(...entriesFor(sites, siteId, slugs, { lastmod: article.dateIso, ...ARTICLE_META }));
  }
  return entries;
}

/** The sitemap document. */
export function sitemapXml(entries) {
  const url = (e) =>
    '  <url>\n' +
    `    <loc>${e.loc}</loc>\n` +
    e.alternates.map((a) => `    <xhtml:link rel="alternate" hreflang="${a.hreflang}" href="${a.href}"/>\n`).join('') +
    `    <lastmod>${e.lastmod}</lastmod>\n` +
    `    <changefreq>${e.changefreq}</changefreq>\n` +
    `    <priority>${e.priority}</priority>\n` +
    '  </url>';
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n' +
    '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' +
    entries.map(url).join('\n') +
    '\n</urlset>\n'
  );
}
