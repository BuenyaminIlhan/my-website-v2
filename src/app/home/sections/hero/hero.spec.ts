import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeHero } from './hero';
import { LangService } from '../../../services/lang.service';
import { heroDe } from '../../../i18n/sections/hero.de';
import { heroEn } from '../../../i18n/sections/hero.en';
import { checkDe } from '../../../i18n/sections/check.de';
import { INTAKE_DEMO } from '../../../intake-demo/intake-demo-switch';
import { host } from '../../../../testing/fixture';

describe('HomeHero', () => {
  let fixture: ComponentFixture<HomeHero>;

  /** The hero holds a @defer block, so its template is resolved asynchronously first. */
  const render = async (lang: 'de' | 'en') => {
    TestBed.configureTestingModule({ imports: [HomeHero], providers: [provideRouter([])] });
    await TestBed.compileComponents();
    TestBed.inject(LangService).applyRoute(lang, 'home');
    fixture = TestBed.createComponent(HomeHero);
    fixture.detectChanges();
    await fixture.whenStable();
    return host(fixture);
  };

  const buttons = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLAnchorElement>('.sx-btn'));

  describe.each([
    ['de', heroDe, '/'],
    ['en', heroEn, '/en'],
  ] as const)('in %s', (lang, text, path) => {
    let el: HTMLElement;
    beforeEach(async () => { el = await render(lang); });

    it('has one h1 with the full headline', () => {
      const h1s = el.querySelectorAll('h1');
      expect(h1s.length).toBe(1);
      expect(h1s[0].textContent?.replace(/\s+/g, ' ').trim()).toBe(text.lines.join(' ') + text.stop);
      expect(h1s[0].querySelectorAll('.hero__line').length).toBe(3);
    });

    it('shows eyebrow and lead', () => {
      expect(el.querySelector('.sx-eyebrow')?.textContent?.trim()).toBe(text.eyebrow);
      expect(el.querySelector('.sx-lead')?.textContent).toBe(text.lead);
    });

    it('links both buttons to sections of the home page', () => {
      const [primary, secondary] = buttons(el);
      expect(primary.textContent?.trim()).toBe(text.primary);
      expect(secondary.textContent?.trim()).toBe(text.secondary);
      expect(primary.getAttribute('href')).toBe(`${path}#kontakt`);
      expect(secondary.getAttribute('href')).toBe(`${path}#loesungen`);
    });

    it('hides the ruler from assistive tech', () => {
      const ruler = el.querySelector('.hero__ruler');
      expect(ruler?.getAttribute('aria-hidden')).toBe('true');
      expect(ruler?.textContent).toContain(text.rulerLeft);
      expect(ruler?.textContent).toContain(text.rulerRight);
    });
  });

  it('is the top section and renders the check console in its slot', async () => {
    const el = await render('de');
    expect(el.querySelector('section#top')).not.toBeNull();
    const slot = el.querySelector('[data-slot="console"]');
    expect(slot?.querySelector('app-site-check .check')).not.toBeNull();
    expect(slot?.querySelector('label')?.textContent?.trim()).toBe(checkDe.frame.label);
    expect(slot?.querySelector('h1')).toBeNull();
  });

  it('gives the console the full width from the start of a run until the restart', async () => {
    const el = await render('de');
    const slot = el.querySelector('[data-slot="console"]');
    const click = (selector: string) => {
      el.querySelector<HTMLButtonElement>(selector)?.click();
      TestBed.tick();
    };
    expect(slot?.classList.contains('hero__console--stage')).toBe(false);
    click('.check__go');
    expect(slot?.classList.contains('hero__console--stage')).toBe(true);
    click('.check__skip');
    expect(slot?.classList.contains('hero__console--stage')).toBe(true);
    click('.check__restart');
    expect(slot?.classList.contains('hero__console--stage')).toBe(false);
  });

  it('draws the decorative signal lines behind the grid', async () => {
    const el = await render('de');
    const lines = el.querySelector('app-signal-lines.hero__lines');
    expect(lines).not.toBeNull();
    expect(lines?.nextElementSibling?.classList.contains('hero__grid')).toBe(true);
    const canvases = el.querySelectorAll('canvas');
    expect(canvases.length).toBe(1);
    expect(canvases[0].getAttribute('aria-hidden')).toBe('true');
    expect(canvases[0].closest('app-signal-lines')).toBe(lines);
  });

  it('keeps a space between the pieces of the measure bar in the plain text', async () => {
    for (const lang of ['de', 'en'] as const) {
      TestBed.resetTestingModule();
      const text = lang === 'de' ? heroDe : heroEn;
      const ruler = (await render(lang)).querySelector('.hero__ruler');
      expect(ruler?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`${text.rulerLeft} ${text.rulerRight}`);
    }
  });

  it('carries no inline styles, so a strict content policy cannot break the entrance', async () => {
    const el = await render('de');
    expect(el.querySelectorAll('[style]').length).toBe(0);
  });

  it('shows no intake demo while its switch is off', async () => {
    const el = await render('de');
    expect(el.querySelector('app-intake-demo')).toBeNull();
    expect(el.querySelector('.hero__grid--intake, .hero__console--intake')).toBeNull();
    expect(el.querySelector('.hero__proof')).toBeNull();
  });

  describe('with the switch for the intake demo on', () => {
    const renderOn = async (lang: 'de' | 'en') => {
      TestBed.configureTestingModule({ providers: [{ provide: INTAKE_DEMO, useValue: true }] });
      return render(lang);
    };

    it.each([
      ['de', heroDe],
      ['en', heroEn],
    ] as const)('shows the demo and its lead instead of the console in %s', async (lang, text) => {
      const el = await renderOn(lang);
      const slot = el.querySelector('[data-slot="console"]');
      expect(slot?.querySelector('app-intake-demo .intake')).not.toBeNull();
      expect(el.querySelector('app-site-check')).toBeNull();
      expect(el.querySelector('.sx-lead')?.textContent).toBe(text.leadIntake);
      expect(el.querySelector('.sx-eyebrow')?.textContent?.trim()).toBe(text.eyebrow);
      expect(slot?.classList.contains('hero__console--intake')).toBe(true);
      expect(el.querySelector('.hero__grid')?.classList.contains('hero__grid--intake')).toBe(true);
    });

    it.each([
      ['de', heroDe],
      ['en', heroEn],
    ] as const)('names under the buttons what every example has in common, in %s', async (lang, text) => {
      const el = await renderOn(lang);
      const list = el.querySelector('ul.hero__proof');
      expect(list?.getAttribute('aria-label')).toBe(text.proof.label);
      expect([...(list?.querySelectorAll('li') ?? [])].map((li) => li.textContent?.trim())).toEqual([...text.proof.items]);
      expect(list?.previousElementSibling?.classList.contains('hero__cta')).toBe(true);
    });

    it('keeps the headline, both buttons and the signal lines aimed at the demo column', async () => {
      const el = await renderOn('de');
      expect(el.querySelectorAll('h1')).toHaveLength(1);
      expect(buttons(el).map((b) => b.textContent?.trim())).toEqual([heroDe.primary, heroDe.secondary]);
      expect(el.querySelector('app-signal-lines')?.nextElementSibling?.classList.contains('hero__grid')).toBe(true);
      expect(el.querySelector('app-intake-demo h1')).toBeNull();
      expect(el.querySelectorAll('[style]').length).toBe(0);
    });
  });
});
