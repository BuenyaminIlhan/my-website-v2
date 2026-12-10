import { PageKey, requiredPagePath } from './route-map';
import { Lang } from './translations';

/**
 * The ONE place that says which page the new header, the hero and the contact
 * section link to as the home page. It was the preview page while the new home
 * page was being built.
 */
export const NEW_HOME_KEY: PageKey = 'home';

/**
 * Absolute in-app path of the home page in a locale: '/' or '/en'. A locale without a
 * home page is a wiring bug and fails the prerender; it never falls back to '/', the
 * German home page.
 */
export function newHomePath(lang: Lang): string {
  return requiredPagePath(NEW_HOME_KEY, lang);
}
