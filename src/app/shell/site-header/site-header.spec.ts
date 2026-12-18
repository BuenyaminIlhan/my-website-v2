import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';
import { NEW_HOME_KEY, newHomePath } from '../../i18n/new-home';
import { LangService } from '../../services/lang.service';
import { Lang } from '../../i18n/translations';
import { PageKey } from '../../i18n/route-map';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { host } from '../../../testing/fixture';

@Component({ selector: 'app-dummy-page', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class DummyPage {}

const squash = (value: string | null | undefined) => (value ?? '').replace(/\s+/g, ' ').trim();

describe('SiteHeader', () => {
  let fixture: ComponentFixture<SiteHeader>;

  const el = () => host(fixture);
  const button = () => el().querySelector<HTMLButtonElement>('.menu-btn') as HTMLButtonElement;
  const panel = () => el().querySelector<HTMLElement>('#site-nav') as HTMLElement;
  const links = () => Array.from(el().querySelectorAll<HTMLAnchorElement>('#site-nav a'));
  const href = (a: HTMLAnchorElement) => a.getAttribute('href');

  function create(lang: Lang) {
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(SiteHeader);
    fixture.detectChanges();
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: DummyPage }])],
    });
  });

  describe('German', () => {
    beforeEach(() => create('de'));

    it('lists the entries with real links to the sections of the new home page', () => {
      expect(links().map(a => [a.textContent?.trim(), href(a)])).toEqual([
        [shellDe.header.solutions, '/#loesungen'],
        [shellDe.header.howWeStart, '/#weg'],
        [shellDe.header.software, '/#software'],
        [shellDe.header.guide, '/blog'],
        [shellDe.header.contact, '/#kontakt'],
      ]);
    });

    it('keeps neighbouring links apart in plain text', () => {
      expect(squash(panel().textContent)).toBe(
        [shellDe.header.solutions, shellDe.header.howWeStart, shellDe.header.software, shellDe.header.guide, shellDe.header.contact].join(' '),
      );
      expect(squash(el().querySelector('.lang')?.textContent)).toBe('DE EN');
    });

    it('points the wordmark at the top of the new home page and labels it', () => {
      const wm = el().querySelector<HTMLAnchorElement>('.wm') as HTMLAnchorElement;
      expect(href(wm)).toBe('/');
      expect(wm.getAttribute('aria-label')).toBe('Softlyx, zur Startseite');
      expect(wm.querySelector('.caret')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('keeps the skip link as the first focusable element', () => {
      const first = el().querySelector<HTMLElement>('a, button, [tabindex]');
      expect(first?.classList.contains('skip-link')).toBe(true);
      expect(first?.getAttribute('href')).toBe('/#main-content');
    });

    it('styles the contact entry as the small outlined amber button', () => {
      const cta = links().at(-1) as HTMLAnchorElement;
      expect(cta.className).toBe('sx-btn sx-btn--amber-line sx-btn--sm');
    });

    it('marks the current language and links to the home page in the other language', () => {
      const [de, en] = Array.from(el().querySelectorAll<HTMLAnchorElement>('.lang-opt'));
      expect(de.textContent?.trim()).toBe('DE');
      expect(en.textContent?.trim()).toBe('EN');
      expect(de.getAttribute('aria-current')).toBe('page');
      expect(de.classList.contains('is-current')).toBe(true);
      expect(en.hasAttribute('aria-current')).toBe(false);
      expect(href(en)).toBe('/en');
      expect(href(de)).toBe('/');
    });

    it('opens and closes the panel with the button and reports it', () => {
      expect(button().getAttribute('aria-expanded')).toBe('false');
      expect(button().getAttribute('aria-controls')).toBe(panel().id);
      expect(panel().classList.contains('open')).toBe(false);

      button().click();
      fixture.detectChanges();
      expect(button().getAttribute('aria-expanded')).toBe('true');
      expect(panel().classList.contains('open')).toBe(true);

      button().click();
      fixture.detectChanges();
      expect(button().getAttribute('aria-expanded')).toBe('false');
    });

    it('closes on Escape and gives the focus back to the button', () => {
      // The button exists only in the narrow layout; the test window is wide, where the
      // stylesheet hides it, and jsdom (like a browser) does not focus a hidden element
      // since 30.1. Show it as the narrow layout does.
      button().style.display = 'inline-flex';
      button().click();
      fixture.detectChanges();
      links()[0].focus();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      fixture.detectChanges();

      expect(button().getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(button());
    });

    it('leaves the focus alone when Escape is pressed with the menu closed', () => {
      const wm = el().querySelector<HTMLAnchorElement>('.wm') as HTMLAnchorElement;
      wm.focus();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(document.activeElement).toBe(wm);
    });

    it('closes when the focus leaves the header, and only then', () => {
      const outside = document.createElement('a');
      outside.href = '/x';
      document.body.appendChild(outside);
      const leave = (from: HTMLElement, to: Element | null) =>
        from.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: to }));
      try {
        button().click();
        fixture.detectChanges();

        leave(links()[0], links()[1]);
        leave(links().at(-1) as HTMLElement, button());
        leave(button(), null);
        fixture.detectChanges();
        expect(button().getAttribute('aria-expanded')).toBe('true');

        leave(links().at(-1) as HTMLElement, outside);
        fixture.detectChanges();
        expect(button().getAttribute('aria-expanded')).toBe('false');
        expect(panel().classList.contains('open')).toBe(false);
      } finally {
        outside.remove();
      }
    });

    it('closes when the focus goes back past the header to the skip link', () => {
      button().click();
      fixture.detectChanges();
      const skip = el().querySelector('.skip-link') as HTMLElement;
      (el().querySelector('.wm') as HTMLElement).dispatchEvent(
        new FocusEvent('focusout', { bubbles: true, relatedTarget: skip }),
      );
      fixture.detectChanges();
      expect(button().getAttribute('aria-expanded')).toBe('false');
    });

    it('puts the controls in the order they are seen: on phones the language switch before the menu button, the menu after it', () => {
      const place = (e: HTMLElement): string => {
        if (e.matches('.menu-btn')) return 'menu';
        if (e.closest('#site-nav')) return 'nav';
        const copy = e.closest('.lang--bar') ? 'bar' : 'row';
        return e.closest('.lang') ? `${copy} ${e.textContent?.trim()}` : 'wm';
      };
      const order = Array.from(el().querySelectorAll<HTMLElement>('.hdr a, .hdr button')).map(place);
      expect(order).toEqual(['wm', 'bar DE', 'bar EN', 'menu', 'nav', 'nav', 'nav', 'nav', 'nav', 'row DE', 'row EN']);
    });

    it('gives both copies of the language switch the same links, the hreflang hint once', () => {
      const group = (sel: string) => Array.from(el().querySelectorAll<HTMLAnchorElement>(`${sel} a`));
      const sig = (a: HTMLAnchorElement) => [a.textContent?.trim(), href(a), a.getAttribute('lang'), a.getAttribute('aria-current')];
      expect(group('.lang--bar').map(sig)).toEqual(group('.lang--row').map(sig));
      expect(group('.lang--row').map(a => a.getAttribute('hreflang'))).toEqual(['de', 'en']);
      expect(group('.lang--bar').map(a => a.getAttribute('hreflang'))).toEqual([null, null]);
      for (const sel of ['.lang--bar', '.lang--row']) {
        expect(el().querySelector(sel)?.getAttribute('aria-label')).toBe(shellDe.header.languageLabel);
      }
    });

    it('closes when an entry is chosen', () => {
      button().click();
      fixture.detectChanges();
      links()[1].click();
      fixture.detectChanges();
      expect(panel().classList.contains('open')).toBe(false);
    });

    it('leaves the scrolling to the router when the link points at the address already shown', async () => {
      await TestBed.inject(Router).navigateByUrl('/#weg');
      const target = document.createElement('div');
      target.id = 'weg';
      document.body.appendChild(target);
      const intoView = vi.fn();
      target.scrollIntoView = intoView;
      const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
      try {
        links()[1].click();
        fixture.detectChanges();
        expect(intoView).not.toHaveBeenCalled();
        expect(scrollTo).not.toHaveBeenCalled();
      } finally {
        scrollTo.mockRestore();
        target.remove();
      }
    });

    it('closes when a navigation ends', async () => {
      button().click();
      fixture.detectChanges();
      await TestBed.inject(Router).navigateByUrl('/#weg');
      fixture.detectChanges();
      expect(panel().classList.contains('open')).toBe(false);
    });

    it('turns compact after a little scrolling and stops listening on destroy', () => {
      const bar = () => el().querySelector('.hdr') as HTMLElement;
      expect(bar().classList.contains('is-compact')).toBe(false);

      Object.defineProperty(window, 'scrollY', { value: 80, configurable: true });
      window.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
      expect(bar().classList.contains('is-compact')).toBe(true);

      const remove = vi.spyOn(window, 'removeEventListener');
      fixture.destroy();
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
      remove.mockRestore();
      Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
    });
  });

  describe('English', () => {
    beforeEach(() => create('en'));

    it('lists the entries without the guide, all on the English home page', () => {
      expect(links().map(a => [a.textContent?.trim(), href(a)])).toEqual([
        [shellEn.header.solutions, '/en#loesungen'],
        [shellEn.header.howWeStart, '/en#weg'],
        [shellEn.header.software, '/en#software'],
        [shellEn.header.contact, '/en#kontakt'],
      ]);
      expect(el().textContent).not.toContain('Ratgeber');
    });

    it('labels the wordmark, the menu and the switch in English', () => {
      expect(el().querySelector('.wm')?.getAttribute('aria-label')).toBe('Softlyx, to the home page');
      expect(button().textContent?.trim()).toBe('Menu');
      expect(panel().getAttribute('aria-label')).toBe('Main menu');
    });

    it('marks EN as current and leads to the German home page', () => {
      const [de, en] = Array.from(el().querySelectorAll<HTMLAnchorElement>('.lang-opt'));
      expect(en.getAttribute('aria-current')).toBe('page');
      expect(de.hasAttribute('aria-current')).toBe(false);
      expect(href(de)).toBe('/');
    });
  });
});

describe('SiteHeader on a page other than the home page', () => {
  let fixture: ComponentFixture<SiteHeader>;
  const el = () => host(fixture);

  async function open(url: string, lang: Lang, pageKey: PageKey) {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: DummyPage }])],
    });
    fixture = TestBed.createComponent(SiteHeader);
    await TestBed.inject(Router).navigateByUrl(url);
    TestBed.inject(LangService).applyRoute(lang, pageKey);
    fixture.detectChanges();
  }

  const langHref = (code: string) =>
    el().querySelector<HTMLAnchorElement>(`.lang-opt[lang="${code}"]`)?.getAttribute('href');

  it('keeps the skip link on the page on screen, not on the home page', async () => {
    await open('/website-erstellen-lassen?ref=x#faq', 'de', 'website-erstellen-lassen');
    expect(el().querySelector('.skip-link')?.getAttribute('href')).toBe('/website-erstellen-lassen#main-content');
  });

  it('switches the language to the same page in the other language', async () => {
    await open('/website-erstellen-lassen', 'de', 'website-erstellen-lassen');
    expect(langHref('en')).toBe('/en/website-development');
    expect(langHref('de')).toBe('/website-erstellen-lassen');
  });

  it('falls back to the home page of a language where the page does not exist', async () => {
    await open('/blog', 'de', 'blog');
    expect(langHref('en')).toBe('/en');
  });

  it('still points the menu at the sections of the home page', async () => {
    await open('/en/legal-notice', 'en', 'legal');
    const hrefs = Array.from(el().querySelectorAll<HTMLAnchorElement>('#site-nav a')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(['/en#loesungen', '/en#weg', '/en#software', '/en#kontakt']);
  });
});

describe('new home page', () => {
  it('is the home page itself', () => {
    expect(NEW_HOME_KEY).toBe('home');
  });

  it('builds the path per language', () => {
    expect(newHomePath('de')).toBe('/');
    expect(newHomePath('en')).toBe('/en');
  });
});
