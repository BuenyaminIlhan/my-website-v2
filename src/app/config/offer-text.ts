import type { Lang } from '../i18n/translations';
import type { OfferText } from '../i18n/sections/offer.types';
import { offerDe } from '../i18n/sections/offer.de';
import { offerTr } from '../i18n/sections/offer.tr';

/**
 * The texts of the offer in a language. English has none: the offer exists on softlyx.de in
 * German and on softlyx.tr in Turkish. Kept apart from offer.ts so that code which only needs
 * the products (the route tree) does not carry the texts into the first bundle.
 */
export function offerTextFor(lang: Lang): OfferText {
  return lang === 'tr' ? offerTr : offerDe;
}
