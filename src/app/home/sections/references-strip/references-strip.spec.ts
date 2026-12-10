import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeReferencesStrip } from './references-strip';
import { LangService } from '../../../services/lang.service';
import { referencesStripDe } from '../../../i18n/sections/references-strip.de';
import { referencesStripEn } from '../../../i18n/sections/references-strip.en';
import { host } from '../../../../testing/fixture';

describe('HomeReferencesStrip', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeReferencesStrip);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', referencesStripDe, 'Täglich im Einsatz'],
    ['en', referencesStripEn, 'In daily use'],
  ] as const)('in %s', (lang, text, caption) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the label and exactly the two references, built from data', () => {
      expect(el.querySelector('.refs__caption')?.textContent).toBe(caption);
      const items = Array.from(el.querySelectorAll('li'));
      expect(items.length).toBe(2);
      expect(text.items.length).toBe(2);
      items.forEach((li, i) => {
        expect(li.querySelector('b')?.textContent).toBe(text.items[i].name);
        expect(li.textContent).toBe(text.items[i].name + ' ' + text.items[i].detail);
      });
      expect(items.map(li => li.querySelector('b')?.textContent)).toEqual(['Zephir', 'HausVio']);
    });

    it('ends with one text link to the references page of this language', () => {
      const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a'));
      expect(links.length).toBe(1);
      expect(links[0].textContent?.trim()).toBe(text.link);
      expect(links[0].classList.contains('sx-link')).toBe(true);
      expect(links[0].getAttribute('href')).toBe(lang === 'de' ? '/referenzen' : '/en/projects');
      // The link sits after the list, never inside an entry.
      expect(el.querySelector('li a')).toBeNull();
    });

    it('has an accessible name, no heading and no placeholder', () => {
      expect(el.querySelector('section')?.getAttribute('aria-label')).toBe(text.label);
      expect(el.querySelectorAll('h1, h2, h3').length).toBe(0);
      expect(el.textContent).not.toMatch(/\[|Dritte|Third/);
    });
  });

  it('words the link as asked', () => {
    expect(referencesStripDe.link).toBe('Alle Referenzen ansehen');
    expect(referencesStripEn.link).toBe('See all projects');
  });

  it('has the German details', () => {
    const el = render('de');
    expect(el.textContent).toContain('Angebots-App für einen Badsanierer');
    expect(el.textContent).toContain('Software für Hausverwaltungen');
  });

  it('carries no inline styles', () => {
    expect(render('de').querySelectorAll('[style]').length).toBe(0);
  });
});
