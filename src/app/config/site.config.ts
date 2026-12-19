import { SITES, SiteId, countrySiteOf } from './sites';
import { SITE_ID } from './site-id';
import featuresJson from './features.json';

/** What differs between the two sites besides the address. Empty = not on that site. */
const SITE_CONTACT = {
  de: { whatsappNumber: '4917656987311', phoneNumber: '491732856136', mailScript: '/send_mail/send_mail.php' },
  tr: { whatsappNumber: '', phoneNumber: '', mailScript: '' },
} as const satisfies Record<SiteId, { whatsappNumber: string; phoneNumber: string; mailScript: string }>;

/**
 * Central site configuration.
 *
 * whatsappNumber: international format without '+' or spaces (e.g. '491701234567').
 * Leave empty to hide the WhatsApp button until a WhatsApp Business number exists.
 *
 * phoneNumber: the number for voice calls, same format. It is a different line from
 * WhatsApp. It is published as the business telephone in the structured data and
 * must match the Google Business Profile and the legal notice; empty = no telephone.
 *
 * googleReviewUrl: paste the Google Business profile review link here to make
 * the invitation to a review appear on the references page. While it is empty the
 * page ships nothing of it.
 *
 * baseUrl: the address of the site being built (SITES in sites.ts: softlyx.de, or softlyx.tr
 * in the build configuration site-tr); canonical, structured data, the sitemap and the form
 * endpoint derive from it. The README section "Domain" lists the plain files that repeat it.
 * email deliberately stays on the old domain ilhan-buenyamin.com, on both sites for now.
 *
 * Contact per site (SITE_CONTACT): softlyx.tr has no WhatsApp number, no telephone and no
 * mail script on its server; its enquiry form hands the enquiry to the visitor's mail app.
 *
 * countrySite: the footer link to the other country site (softlyx.tr from softlyx.de and
 * back), its home page and language. The /tr/... -> softlyx.tr 301 in public/.htaccess is
 * a URL move only, never a language or IP sniff.
 *
 * features: switches for parts that are built but not released. All start off, and
 * switching one on is a release decision, made on purpose in this file and in
 * site.config.spec.ts together (the spec fails until both agree).
 *   chat      - the chat window on the site.
 *   siteCheck - the real website check in the hero console (instead of the example).
 *   demos     - the live demos on the solution pages.
 *   positioningV2 - the new home page, the five product pages and the reviews section
 *               (concept of 2026-12-19). Also lists their pages in the sitemap.
 *   scene     - the scene "from paper chaos to one place" on the home page instead of the
 *               desk switch, and the recording route /szene.
 *   caseHausvio - the case study page /referenzen/hausvio, alone or with positioningV2.
 *
 * The values live in features.json, so the Node scripts (the sitemap) read the same
 * switches as the app; the release decision stays one edit, together with site.config.spec.ts.
 */
export const SITE_CONFIG = {
  brandName: 'Softlyx',
  baseUrl: SITES[SITE_ID].baseUrl,
  email: 'mail@ilhan-buenyamin.com',
  whatsappNumber: SITE_CONTACT[SITE_ID].whatsappNumber as string,
  phoneNumber: SITE_CONTACT[SITE_ID].phoneNumber as string,
  googleReviewUrl: '',
  countrySite: countrySiteOf(SITE_ID),
  features: featuresJson,
} as const;

/** Where both forms post. Absolute on purpose: `ng serve` posts to the deployed script,
 *  which allows localhost via CORS — a relative URL would break local development.
 *  Empty on a site without a mail script (softlyx.tr): the form then opens a prefilled mail. */
export const MAIL_ENDPOINT = mailEndpointOf(SITE_CONFIG.baseUrl, SITE_CONTACT[SITE_ID].mailScript);

/** The form endpoint of a site: its address plus the script path, or '' where it has no script. */
export function mailEndpointOf(baseUrl: string, script: string): string {
  return script ? `${baseUrl}${script}` : '';
}

/** A prefilled mail to the site's address — the way out both forms offer when sending
 *  fails. Subject and body are encoded, so a `&` or `#` in what the visitor typed
 *  cannot cut the body short. */
export function mailtoUrl(subject: string, lines: readonly string[]): string {
  return `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}`
    + `&body=${encodeURIComponent(lines.join('\n'))}`;
}
