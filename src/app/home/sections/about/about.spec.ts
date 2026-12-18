import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { HomeAbout } from './about';
import { LangService } from '../../../services/lang.service';
import { aboutDe } from '../../../i18n/sections/about.de';
import { aboutEn } from '../../../i18n/sections/about.en';
import { host } from '../../../../testing/fixture';
import { compiledCss } from '../../../../testing/compiled-css';
import { namesOwner } from '../../../../testing/owner-name';

describe('HomeAbout', () => {
  const render = (lang: 'de' | 'en') => {
    TestBed.inject(LangService).applyRoute(lang, 'home');
    const fixture = TestBed.createComponent(HomeAbout);
    fixture.detectChanges();
    return host(fixture);
  };

  describe.each([
    ['de', aboutDe, 'Wer dahintersteht'],
    ['en', aboutEn, 'Who is behind Softlyx'],
  ] as const)('in %s', (lang, text, eyebrow) => {
    let el: HTMLElement;
    beforeEach(() => { el = render(lang); });

    it('shows the head with one h2, no h1 and no id on the section', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`07 ${eyebrow}`);
      expect(el.querySelectorAll('h2').length).toBe(1);
      expect(el.querySelector('h2')?.textContent).toBe(text.heading);
      expect(el.querySelectorAll('h1').length).toBe(0);
      const section = el.querySelector('section');
      expect(section?.hasAttribute('id')).toBe(false);
      expect(section?.classList.contains('sx-section')).toBe(true);
      expect(section?.getAttribute('aria-labelledby')).toBe(el.querySelector('h2')?.id);
    });

    it('shows both paragraphs', () => {
      const paragraphs = Array.from(el.querySelectorAll('.about__p')).map(p => p.textContent);
      expect(paragraphs).toEqual([...text.paragraphs]);
    });

    it('shows the portrait with its real size, lazy loading and no owner name', () => {
      const img = el.querySelector('picture img');
      expect(img?.getAttribute('src')).toBe('assets/img/Profile_2.jpg');
      expect(el.querySelector('picture source')?.getAttribute('srcset')).toBe('assets/img/Profile_2.webp');
      // Shown at most 360px wide: 1080px covers phones with three device pixels per CSS pixel.
      expect(img?.getAttribute('width')).toBe('1080');
      expect(img?.getAttribute('height')).toBe('1496');
      expect(img?.getAttribute('loading')).toBe('lazy');
      expect(img?.getAttribute('decoding')).toBe('async');
      expect(img?.getAttribute('alt')).toBe(text.portraitAlt);
      expect(namesOwner(el.innerHTML)).toBe(false);
      expect(namesOwner(el.textContent ?? '')).toBe(false);
    });

    it('has four hidden corner marks and a hidden caption', () => {
      expect(el.querySelectorAll('.about__portrait > i[aria-hidden="true"]').length).toBe(4);
      const caption = el.querySelector('.about__caption');
      expect(caption?.getAttribute('aria-hidden')).toBe('true');
      expect(caption?.textContent).toBe(`${text.captions[0]} ${text.captions[1]}`);
      expect(Array.from(caption?.querySelectorAll('span') ?? []).map(s => s.textContent)).toEqual([...text.captions]);
    });

    it('has no controls, no inline styles and no list of technologies', () => {
      expect(el.querySelectorAll('a, button, [tabindex], ul, ol').length).toBe(0);
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });
  });

  it('keeps a space between the two captions in the plain text', () => {
    for (const [lang, text] of [['de', aboutDe], ['en', aboutEn]] as const) {
      TestBed.resetTestingModule();
      const caption = render(lang).querySelector('.about__caption');
      expect(caption?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`${text.captions[0]} ${text.captions[1]}`);
    }
  });

  it('gives the first paragraph after the heading the larger top margin', () => {
    const css = compiledCss('src/app/home/sections/about/about.scss');
    expect(css).toMatch(/\.about__heading\s*\+\s*\.about__p[^{]*\{[^}]*margin-top:\s*28px/);
    expect(css).not.toContain('first-of-type');
  });

  it('keeps the owner name out of both text files', () => {
    expect(namesOwner(JSON.stringify(aboutDe))).toBe(false);
    expect(namesOwner(JSON.stringify(aboutEn))).toBe(false);
  });

  it('has the German paragraphs of the prototype', () => {
    expect(aboutDe.heading).toBe('Wenn Sie anrufen, bin ich am Telefon.');
    expect(aboutDe.paragraphs[1]).toBe(
      'Deshalb nehme ich nur wenige Betriebe gleichzeitig an. ' +
        'Dafür kenne ich Ihren Betrieb nach kurzer Zeit fast so gut wie Sie.',
    );
  });
});
