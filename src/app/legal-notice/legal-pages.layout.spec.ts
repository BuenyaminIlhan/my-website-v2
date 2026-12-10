import { describe, it, expect, beforeEach } from 'vitest';
import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LegalNotice } from './legal-notice';
import { PrivacyPolicy } from '../privacy-policy/privacy-policy';
import { NotFound } from '../not-found/not-found';
import { LangService } from '../services/lang.service';
import { PageKey } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { compiledCss, splitMedia } from '../../testing/compiled-css';

/**
 * The legal notice, the privacy policy and the 404 page carry the look of the other
 * sub-pages. What a DOM test of the content cannot see (compiled rules, the shape of
 * the markup) is pinned here; the measuring in a real browser is scripts/layout-check.mjs.
 */
const SHEETS = {
  legal: 'src/app/legal-notice/legal-notice.scss',
  privacy: 'src/app/privacy-policy/privacy-policy.scss',
  notFound: 'src/app/not-found/not-found.scss',
};

const PAGES: [string, Type<unknown>, PageKey][] = [
  ['legal notice', LegalNotice, 'legal'],
  ['privacy policy', PrivacyPolicy, 'privacy'],
  ['404 page', NotFound, 'notFound'],
];

const OLD_CLASSES = '.section-padding, .legal-page, .legal-note, .btn-primary, .btn-ghost, .not-found, [class*="nf-"], .bracket, .back-link';

const mount = (component: Type<unknown>, lang: Lang, key: PageKey): HTMLElement => {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  TestBed.inject(LangService).applyRoute(lang, key);
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return host(fixture);
};

/** The declarations of the first rule whose selector is exactly `selector`. */
const rule = (css: string, selector: string): string | undefined => {
  const start = css.indexOf(`${selector}{`);
  return start < 0 ? undefined : css.slice(start, css.indexOf('}', start) + 1);
};

describe('legal pages and 404 page look', () => {
  beforeEach(() => TestBed.resetTestingModule());

  describe.each(PAGES)('%s markup', (_name, component, key) => {
    it.each(['de', 'en'] as const)('has one h1, no old class and sound heading levels in %s', lang => {
      const el = mount(component, lang, key);
      expect(el.querySelectorAll('h1')).toHaveLength(1);
      expect(el.querySelector(OLD_CLASSES)).toBeNull();
      const levels = Array.from(el.querySelectorAll('h1,h2,h3,h4')).map(h => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1);
    });

    it('names its section by the h1', () => {
      const el = mount(component, 'de', key);
      const section = el.querySelector('section[aria-labelledby]');
      expect(el.querySelector(`#${section?.getAttribute('aria-labelledby')}`)?.tagName).toBe('H1');
    });
  });

  describe('stylesheets', () => {
    const legal = compiledCss(SHEETS.legal);
    const privacy = compiledCss(SHEETS.privacy);
    const notFound = compiledCss(SHEETS.notFound);

    it('keep the legal pages on one set of rules', () => {
      expect(legal).toBe(privacy);
    });

    it.each(Object.entries(SHEETS))('%s stays under the 6 kB warning budget for a component stylesheet', (_n, path) => {
      expect(compiledCss(path).length).toBeLessThan(6 * 1024);
    });

    it('never breaks a word of a headline by itself', () => {
      for (const css of [legal, notFound]) {
        expect(css).toMatch(/__title\{[^}]*hyphens:manual/);
        expect(css).not.toContain('hyphens:auto');
        expect(css).not.toMatch(/__title\{[^}]*overflow-wrap:(break-word|anywhere)/);
      }
    });

    it('makes the headline smaller on phones, where "Datenschutz" would not fit a 320px window', () => {
      const phone = splitMedia(legal, 'max-width: 699px').inside;
      expect(phone).toMatch(/\.lg__title\{font-size:clamp\(32px,10vw,40px\)\}/);
    });

    it('keeps a reading measure and lets long addresses and links wrap', () => {
      expect(rule(legal, '.lg__doc')).toMatch(/max-width:40em/);
      expect(rule(legal, '.lg__doc')).toMatch(/overflow-wrap:break-word/);
      expect(rule(legal, '.lg__doc a')).toMatch(/overflow-wrap:anywhere/);
    });

    it('underlines links and shows the focus', () => {
      expect(rule(legal, '.lg__doc a')).toMatch(/text-decoration:underline/);
      expect(legal).toMatch(/\.lg__doc a:focus-visible\{outline:2px solid var\(--sx-amber\)/);
      expect(legal).toMatch(/\.lg__note a\{[^}]*text-decoration:underline/);
    });

    it('moves nothing', () => {
      for (const css of [legal, notFound]) expect(css).not.toMatch(/animation|transition|@keyframes/);
    });

    it('takes the page head from the shared parts', () => {
      expect(rule(legal, '.lg')).toMatch(/padding:calc\(var\(--sx-hdr\)/);
      expect(rule(notFound, '.er')).toMatch(/padding:calc\(var\(--sx-hdr\)/);
    });
  });

  describe('legal pages', () => {
    it.each([['legal', LegalNotice], ['privacy', PrivacyPolicy]] as const)('set the way back like an eyebrow (%s)', (key, component) => {
      const back = mount(component, 'de', key).querySelector('a.lg__back');
      expect(back?.classList.contains('sx-eyebrow')).toBe(true);
      expect(back?.textContent?.trim()).toBe('← Zurück');
    });

    it.each([['legal', LegalNotice], ['privacy', PrivacyPolicy]] as const)('show the note on the translation only (%s)', (key, component) => {
      expect(mount(component, 'de', key).querySelector('.lg__note')).toBeNull();
      const note = mount(component, 'en', key);
      expect(note.querySelector('.lg__note a')?.textContent).toBe('German version');
    });

    it.each([['legal', LegalNotice, '/legal-notice'], ['privacy', PrivacyPolicy, '/privacy-policy']] as const)(
      'the translation links to the German version at its route-map address (%s)', (key, component, href) => {
        const link = mount(component, 'en', key).querySelector('.lg__note a');
        expect(link?.getAttribute('href')).toBe(href);
      },
    );
  });

  describe('404 page', () => {
    it('keeps the big code and gives both ways back the buttons of the new building blocks', () => {
      const el = mount(NotFound, 'de', 'notFound');
      expect(el.querySelector('.er__code')?.textContent).toBe('[404]');
      const buttons = Array.from(el.querySelectorAll('.er__actions a'));
      expect(buttons.map(b => b.className)).toEqual(['sx-btn sx-btn--solid', 'sx-btn sx-btn--line']);
    });
  });
});
