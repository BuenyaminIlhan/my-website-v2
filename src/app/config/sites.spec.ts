import { describe, it, expect } from 'vitest';
import { LOCALE_SITE, SITES, countrySiteOf, siteOf } from './sites';
import { SITE_ID } from './site-id';
import { SITE_ID as SITE_ID_TR } from './site-id.tr';
import { SITE_CONFIG, MAIL_ENDPOINT, mailEndpointOf } from './site.config';
import { ALL_LOCALES, SUPPORTED_LOCALES } from '../i18n/translations';

describe('sites', () => {
  it('serves German and English on softlyx.de and Turkish only on softlyx.tr', () => {
    expect(SITES.de).toMatchObject({ baseUrl: 'https://softlyx.de', locales: ['de', 'en'], defaultLocale: 'de' });
    expect(SITES.tr).toMatchObject({ baseUrl: 'https://softlyx.tr', locales: ['tr'], defaultLocale: 'tr' });
  });

  it('puts every language on exactly one site, the one that lists it', () => {
    for (const lang of ALL_LOCALES) {
      expect(siteOf(lang).locales).toContain(lang);
      expect(SITES[LOCALE_SITE[lang]]).toBe(siteOf(lang));
    }
    expect(Object.values(SITES).flatMap(site => site.locales).sort()).toEqual([...ALL_LOCALES].sort());
  });

  it('links each site to the home page of the other one, in its language', () => {
    expect(countrySiteOf('de')).toEqual({ url: 'https://softlyx.tr/', lang: 'tr' });
    expect(countrySiteOf('tr')).toEqual({ url: 'https://softlyx.de/', lang: 'de' });
  });

  it('builds softlyx.de by default; the configuration site-tr swaps the site id', () => {
    expect(SITE_ID).toBe('de');
    // The replacement file of site-tr names the Turkish site.
    expect(SITE_ID_TR).toBe('tr');
    expect(SITES[SITE_ID_TR].locales).toEqual(['tr']);
    expect(SUPPORTED_LOCALES).toEqual(['de', 'en']);
    expect(SITE_CONFIG.baseUrl).toBe('https://softlyx.de');
    expect(SITE_CONFIG.countrySite).toEqual(countrySiteOf('de'));
  });

  it('posts the form to the mail script of the site, and nowhere where there is none', () => {
    expect(MAIL_ENDPOINT).toBe('https://softlyx.de/send_mail/send_mail.php');
    expect(mailEndpointOf('https://softlyx.tr', '')).toBe('');
    expect(mailEndpointOf('https://softlyx.tr', '/x.php')).toBe('https://softlyx.tr/x.php');
  });
});
