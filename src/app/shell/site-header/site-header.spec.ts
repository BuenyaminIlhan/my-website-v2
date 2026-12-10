import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SiteHeader } from './site-header';
import { isNewHomeUrl, newHomePath } from '../../i18n/new-home';
import { LangService } from '../../services/lang.service';
import { Lang } from '../../i18n/translations';
import { shellDe } from '../../i18n/sections/shell.de';
import { shellEn } from '../../i18n/sections/shell.en';
import { host } from '../../../testing/fixture';

@Component({ selector: 'app-dummy-page', template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class DummyPage {}

describe('SiteHeader', () => {
  let fixture: ComponentFixture<SiteHeader>;

  const el = () => host(fixture);
  const button = () => el().querySelector<HTMLButtonElement>('.menu-btn') as HTMLButtonElement;
  const panel = () => el().querySelector<HTMLElement>('#site-nav') as HTMLElement;
  const links = () => Array.from(el().querySelectorAll<HTMLAnchorElement>('#site-nav a'));
  const href = (a: HTMLAnchorElement) => a.getAttribute('href');

  function create(lang: Lang) {
    TestBed.inject(LangService).applyRoute(lang, 'vorschau');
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
        [shellDe.header.solutions, '/vorschau#loesungen'],
        [shellDe.header.howWeStart, '/vorschau#weg'],
        [shellDe.header.software, '/vorschau#software'],
        [shellDe.header.guide, '/blog'],
        [shellDe.header.contact, '/vorschau#kontakt'],
      ]);
    });

    it('points the wordmark at the top of the new home page and labels it', () => {
      const wm = el().querySelector<HTMLAnchorElement>('.wm') as HTMLAnchorElement;
      expect(href(wm)).toBe('/vorschau');
      expect(wm.getAttribute('aria-label')).toBe('Softlyx, zur Startseite');
      expect(wm.querySelector('.caret')?.getAttribute('aria-hidden')).toBe('true');
    });

    it('keeps the skip link as the first focusable element', () => {
      const first = el().querySelector<HTMLElement>('a, button, [tabindex]');
      expect(first?.classList.contains('skip-link')).toBe(true);
      expect(first?.getAttribute('href')).toBe('/vorschau#main-content');
    });

    it('styles the contact entry as the small outlined amber button', () => {
      const cta = links().at(-1) as HTMLAnchorElement;
      expect(cta.className).toBe('sx-btn sx-btn--amber-line sx-btn--sm');
    });

    it('marks the current language and links to the other preview address', () => {
      const [de, en] = Array.from(el().querySelectorAll<HTMLAnchorElement>('.lang-opt'));
      expect(de.textContent?.trim()).toBe('DE');
      expect(en.textContent?.trim()).toBe('EN');
      expect(de.getAttribute('aria-current')).toBe('page');
      expect(de.classList.contains('is-current')).toBe(true);
      expect(en.hasAttribute('aria-current')).toBe(false);
      expect(href(en)).toBe('/en/vorschau');
      expect(href(de)).toBe('/vorschau');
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

    it('closes when an entry is chosen', () => {
      button().click();
      fixture.detectChanges();
      links()[1].click();
      fixture.detectChanges();
      expect(panel().classList.contains('open')).toBe(false);
    });

    it('closes when a navigation ends', async () => {
      button().click();
      fixture.detectChanges();
      await TestBed.inject(Router).navigateByUrl('/vorschau#weg');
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

    it('lists the entries without the guide, all on the English preview address', () => {
      expect(links().map(a => [a.textContent?.trim(), href(a)])).toEqual([
        [shellEn.header.solutions, '/en/vorschau#loesungen'],
        [shellEn.header.howWeStart, '/en/vorschau#weg'],
        [shellEn.header.software, '/en/vorschau#software'],
        [shellEn.header.contact, '/en/vorschau#kontakt'],
      ]);
      expect(el().textContent).not.toContain('Ratgeber');
    });

    it('labels the wordmark, the menu and the switch in English', () => {
      expect(el().querySelector('.wm')?.getAttribute('aria-label')).toBe('Softlyx, to the home page');
      expect(button().textContent?.trim()).toBe('Menu');
      expect(panel().getAttribute('aria-label')).toBe('Main menu');
    });

    it('marks EN as current and leads to the German preview address', () => {
      const [de, en] = Array.from(el().querySelectorAll<HTMLAnchorElement>('.lang-opt'));
      expect(en.getAttribute('aria-current')).toBe('page');
      expect(de.hasAttribute('aria-current')).toBe(false);
      expect(href(de)).toBe('/vorschau');
    });
  });
});

describe('new home page', () => {
  it('knows the preview addresses in both languages, with or without slash, query or fragment', () => {
    for (const url of ['/vorschau', '/vorschau/', 'vorschau', '/en/vorschau/', '/vorschau#weg', '/en/vorschau?x=1']) {
      expect(isNewHomeUrl(url), url).toBe(true);
    }
  });

  it('does not take any other page for it', () => {
    for (const url of ['/', '', '/en', '/blog', '/sorglos-paket', '/en/website-development', '/vorschau/x', '/de/vorschau']) {
      expect(isNewHomeUrl(url), url).toBe(false);
    }
  });

  it('builds the path per language', () => {
    expect(newHomePath('de')).toBe('/vorschau');
    expect(newHomePath('en')).toBe('/en/vorschau');
  });
});
