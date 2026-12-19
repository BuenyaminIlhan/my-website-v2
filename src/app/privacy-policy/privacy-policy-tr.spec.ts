import { describe, it, expect, afterEach } from 'vitest';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { PrivacyPolicyTr } from './privacy-policy-tr';
import { LegalNoticeTr } from '../legal-notice/legal-notice-tr';
import { LangService } from '../services/lang.service';
import { SITE_CONFIG } from '../config/site.config';
import { PageKey } from '../i18n/route-map';
import { tr } from '../i18n/tr';
import { checkRule } from '../../testing/text-rules';
import { host } from '../../testing/fixture';

const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

const render = (component: Type<unknown>, key: PageKey): HTMLElement => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.inject(LangService).applyRoute('tr', key);
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return host(fixture);
};

const paragraphAfter = (root: HTMLElement, heading: RegExp): string => {
  const h = [...root.querySelectorAll('h2')].find(el => heading.test(said(el)));
  return said(h?.nextElementSibling ?? null);
};

const hreflangs = () =>
  Array.from(document.head.querySelectorAll('link[rel="alternate"][hreflang]')).map(l => [l.getAttribute('hreflang'), l.getAttribute('href')]);

afterEach(() => document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(el => el.remove()));

/*
 * The legal pages of softlyx.tr, taken over from the former site on 2026-12-18. Their wording
 * is the owner's; only dashes as punctuation were changed, and on the owner's word two passages
 * about things the new site does not do were removed. These cases pin what must not drift.
 */
describe('Gizlilik Politikası (softlyx.tr)', () => {
  it('is the KVKK notice of the site, under its Turkish title, with all thirteen parts', () => {
    const el = render(PrivacyPolicyTr, 'privacy');
    expect(said(el.querySelector('h1'))).toBe(tr.footer.privacy);
    expect(said(el.querySelector('.lg__note'))).toMatch(/^Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu/);
    const headings = [...el.querySelectorAll('h2')].map(h => said(h));
    expect(headings).toHaveLength(13);
    expect(headings[0]).toBe('1. Veri sorumlusu');
    expect(headings[12]).toBe("13. Avrupa Birliği'nden ziyaret edenler için");
  });

  it('names the same controller as the German policy and the Künye, with the Turkish address as contact point', () => {
    const el = render(PrivacyPolicyTr, 'privacy');
    expect(paragraphAfter(el, /Veri sorumlusu/)).toContain('Beethovenstr. 13 53721 Siegburg, Almanya');
    expect(said(el)).toContain('Türkiye\'deki iletişim adresi: Ergenekon Mh. Özkök Sk. No 9, 45400 Turgutlu / Manisa, Türkiye');
    const mails = [...el.querySelectorAll<HTMLAnchorElement>('a[href^="mailto:"]')].map(a => a.getAttribute('href'));
    expect(mails).toEqual([`mailto:${SITE_CONFIG.email}`, `mailto:${SITE_CONFIG.email}`]);
  });

  it('keeps the interim wording on the safeguard for the transfer abroad until the contract is signed', () => {
    // "planlanmaktadır" and "başvurulacaktır": no legal basis is claimed before the
    // standard contract exists. Replace this paragraph only together with the signed contract.
    const el = render(PrivacyPolicyTr, 'privacy');
    const paragraphs = [...el.querySelectorAll('p')].map(p => said(p));
    expect(paragraphs).toContain(
      'Bu aktarım için uygun güvence olarak Kurulca ilan edilen standart sözleşmenin esas alınması planlanmaktadır. ' +
      'Sözleşmenin imzalanması için barındırma sağlayıcısına başvurulacaktır; sözleşme imzalandığında, Kanunun 9. ' +
      'maddesi uyarınca imza tarihinden itibaren beş iş günü içinde Kuruma bildirilecek ve bu metin güncellenecektir.',
    );
  });

  it('has no dash as punctuation in what the visitor reads', () => {
    const el = render(PrivacyPolicyTr, 'privacy');
    expect(checkRule('dash', said(el))).toEqual([]);
  });

  it('describes only what the new site does: no browser storage, no IP terminal', () => {
    // The site stores nothing in the browser and has no IP display (owner, 2026-12-18).
    const text = said(render(PrivacyPolicyTr, 'privacy'));
    expect(text).not.toMatch(/localStorage|yerel depo|terminal|IP adresinizin gösterilmesi/i);
    expect(text).toContain('hiçbir çerez kullanmaz');
  });

  it('sets the Turkish meta texts and lists the privacy pages of both sites as alternates', () => {
    render(PrivacyPolicyTr, 'privacy');
    expect(TestBed.inject(Title).getTitle()).toBe(tr.meta.privacyTitle);
    expect(hreflangs()).toEqual([
      ['de', 'https://softlyx.de/privacy-policy/'],
      ['en', 'https://softlyx.de/en/privacy-policy/'],
      ['tr', 'https://softlyx.tr/gizlilik-politikasi/'],
      ['x-default', 'https://softlyx.de/privacy-policy/'],
    ]);
  });
});

describe('Künye (softlyx.tr)', () => {
  it('names the provider with the Siegburg address and VAT ID, the Turkish address as contact, phone and mail', () => {
    const el = render(LegalNoticeTr, 'legal');
    expect(said(el.querySelector('h1'))).toBe(tr.footer.legal);
    expect(paragraphAfter(el, /Hizmet sağlayıcı/)).toBe('Bünyamin Ilhan Beethovenstr. 13 53721 Siegburg, Almanya KDV kimlik numarası (USt-IdNr.): DE365661578');
    expect(paragraphAfter(el, /Türkiye'deki iletişim adresi/)).toBe('Ergenekon Mh. Özkök Sk. No 9 45400 Turgutlu / Manisa, Türkiye');
    expect(el.querySelector('a[href^="tel:"]')?.getAttribute('href')).toBe('tel:+905365619919');
    expect(el.querySelector('a[href^="mailto:"]')?.getAttribute('href')).toBe(`mailto:${SITE_CONFIG.email}`);
  });

  it('keeps the dispute resolution under consumer law no. 6502 and links the Turkish privacy policy', () => {
    const el = render(LegalNoticeTr, 'legal');
    expect(paragraphAfter(el, /Uyuşmazlık çözümü/)).toContain('6502 sayılı Tüketicinin Korunması Hakkında Kanun');
    const privacy = [...el.querySelectorAll('a')].find(a => said(a) === tr.footer.privacy);
    expect(privacy?.getAttribute('href')).toBe('/gizlilik-politikasi');
    expect(checkRule('dash', said(el))).toEqual([]);
  });

  it('sets the Turkish meta title', () => {
    render(LegalNoticeTr, 'legal');
    expect(TestBed.inject(Title).getTitle()).toBe(tr.meta.legalTitle);
  });
});
