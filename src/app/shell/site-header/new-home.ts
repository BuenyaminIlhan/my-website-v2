import { PageKey, urlPathFor, urlPathsFor } from '../../i18n/route-map';
import { Lang } from '../../i18n/translations';

/**
 * The ONE place that says which page is the new home page. Today it is the preview
 * page; the task that switches the whole site changes this one line to 'home'.
 */
export const NEW_HOME_KEY: PageKey = 'vorschau';

/** Absolute in-app path of the new home page in a locale, e.g. '/vorschau' or '/en/vorschau'. */
export function newHomePath(lang: Lang): string {
  return '/' + (urlPathFor(NEW_HOME_KEY, lang) ?? '');
}

/**
 * True when an address (path, optionally with query or fragment, with or without
 * slashes at the ends) is the new home page in any locale. Pure string work, so it
 * gives the same answer on the server and in the browser.
 */
export function isNewHomeUrl(url: string): boolean {
  const path = url.split(/[?#]/, 1)[0].replace(/^\/+|\/+$/g, '');
  return Object.values(urlPathsFor(NEW_HOME_KEY)).includes(path);
}
