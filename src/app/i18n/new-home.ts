import { PageKey, urlPathFor } from './route-map';
import { Lang } from './translations';

/**
 * The ONE place that says which page the new header, the hero and the contact
 * section link to as the home page. It was the preview page while the new home
 * page was being built.
 */
export const NEW_HOME_KEY: PageKey = 'home';

/** Absolute in-app path of the home page in a locale: '/' or '/en'. */
export function newHomePath(lang: Lang): string {
  return '/' + (urlPathFor(NEW_HOME_KEY, lang) ?? '');
}
