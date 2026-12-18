import { Lang } from '../i18n/translations';
import { areaContactDe } from '../i18n/sections/area-pages.de';

/** The languages that have city pages: German on softlyx.de, Turkish on softlyx.tr. */
export type AreaLang = 'de' | 'tr';

/** The words around the text of a city page: contact block, labels, the button. */
export interface AreaContactText {
  heading: string;
  lead: string;
  cta: string;
  phoneLabel: string;
  mailLabel: string;
  questionsEyebrow: string;
}

/**
 * The Turkish texts of the city pages carry no contact block. It is put together from
 * approved Turkish texts of the site, word for word: heading and lead of the contact section
 * of the home page (contact.tr.ts), the eyebrow of its questions (questions.tr.ts), the name of
 * the Dijital Check-up for the button that leads there (digital-check.tr.ts) and the two
 * channel names of the desk switch (desk-switch.tr.ts); area-page.spec.ts checks each against
 * its source. Copied rather than imported: an import would split those texts into chunks of
 * their own and change what the German pages preload. The owner may still replace them with
 * words of their own (open point of 2026-12-18).
 */
const areaContactTr: AreaContactText = {
  heading: 'Nerede aksadığını bana anlatın.',
  lead: 'Otuz dakikalık ücretsiz bir görüşme. Sonunda size yardımcı olup olamayacağımı, olabileceksem nasıl olacağını bilirsiniz.',
  cta: 'Dijital Check-up',
  phoneLabel: 'Telefon',
  mailLabel: 'E-posta',
  questionsEyebrow: 'Sorular',
};

export const AREA_CONTACT: Readonly<Record<AreaLang, AreaContactText>> = { de: areaContactDe, tr: areaContactTr };

/** The language of a city page. English has none; a German page is the safe reading. */
export function areaLangOf(lang: Lang): AreaLang {
  return lang === 'tr' ? 'tr' : 'de';
}
