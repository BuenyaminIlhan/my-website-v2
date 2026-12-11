import { describe, it, expect, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { SCREENS_PAGES, SolutionPage } from './solution-page';
import { SOLUTION_SCREENS } from '../solution-screens/solution-screens-switch';
import { SCREENS_ENQUIRY } from '../solution-screens/enquiry-screens/enquiry-screens';
import { SCREENS_KNOWLEDGE } from '../solution-screens/knowledge-screens/knowledge-screens';
import { LangService } from '../services/lang.service';
import { Reveal } from '../motion/reveal/reveal';
import { PageKey } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { SOLUTION_PAGE_CASES, SOLUTION_PAGE_ROWS, said } from '../../testing/solution-pages';

let fixture: ComponentFixture<SolutionPage>;

/** Renders a solution page with the switch for the example screens set, the @defer block settled. */
async function render(lang: Lang, key: PageKey, screens: boolean): Promise<HTMLElement> {
  TestBed.configureTestingModule({
    imports: [SolutionPage],
    providers: [
      provideRouter([]),
      { provide: ActivatedRoute, useValue: { snapshot: { data: { lang, pageKey: key } } } },
      { provide: SOLUTION_SCREENS, useValue: screens },
    ],
  });
  await TestBed.compileComponents();
  TestBed.inject(LangService).applyRoute(lang, key);
  fixture = TestBed.createComponent(SolutionPage);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return host(fixture);
}

/** The page's markup without Angular's per-run attribute names. */
const markup = (el: HTMLElement): string => el.innerHTML.replace(/_ng(content|host)-[a-z0-9-]+/g, '_ng');

afterEach(() => {
  document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((el) => el.remove());
  document.getElementById('page-jsonld')?.remove();
});

describe('the example screens on the solution pages', () => {
  it.each(SOLUTION_PAGE_ROWS)('leave no trace on %s in %s while the switch is off', async (key, lang) => {
    const el = await render(lang, key, false);
    expect(el.querySelector('#beispiel')).toBeNull();
    expect(el.querySelector('app-enquiry-screens, [role="img"]')).toBeNull();
    expect(el.querySelector('#h-beispiel')).toBeNull();
  });

  it('are on the enquiry and the knowledge assistant page only, until the office page has a block', () => {
    expect(SCREENS_PAGES).toEqual(['anfrage-assistent', 'wissens-assistent']);
  });

  it.each(SOLUTION_PAGE_CASES.filter((c) => !SCREENS_PAGES.includes(c.key)).map((c) => c.key))(
    'add nothing to %s even with the switch on',
    async (key) => {
      const off = markup(await render('de', key, false));
      TestBed.resetTestingModule();
      const on = await render('de', key, true);
      expect(on.querySelector('#beispiel')).toBeNull();
      expect(markup(on)).toBe(off);
    },
  );

  it.each(['de', 'en'] as const)('show the block on the enquiry assistant page in %s, right after the tasks', async (lang) => {
    const el = await render(lang, 'anfrage-assistent', true);
    const section = el.querySelector('section#beispiel');
    expect(section?.getAttribute('aria-labelledby')).toBe('h-beispiel');
    expect(section?.classList.contains('sx-section')).toBe(true);
    expect(section?.previousElementSibling?.id).toBe('aufgaben');
    expect(section?.nextElementSibling?.id).toBe('ablauf');
    const heading = section?.querySelector('#h-beispiel');
    expect(heading?.tagName).toBe('H2');
    expect(said(section)).toContain(SCREENS_ENQUIRY[lang].captions[2].text);
    expect(section?.querySelectorAll('[role="img"]')).toHaveLength(2);
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it.each(['de', 'en'] as const)('show the block on the knowledge assistant page in %s, right after the tasks', async (lang) => {
    const el = await render(lang, 'wissens-assistent', true);
    const section = el.querySelector('section#beispiel') as HTMLElement;
    expect(section.getAttribute('aria-labelledby')).toBe('h-beispiel');
    expect([section.previousElementSibling?.id, section.nextElementSibling?.id]).toEqual(['aufgaben', 'ablauf']);
    expect(section.querySelector('app-knowledge-screens')).not.toBeNull();
    expect(section.querySelector('app-enquiry-screens')).toBeNull();
    expect(section.querySelector('#h-beispiel')?.tagName).toBe('H2');
    expect(said(section)).toContain(SCREENS_KNOWLEDGE[lang].captions[2].text);
    expect(section.querySelectorAll('[role="img"]')).toHaveLength(2);
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('keep the headings of the page in order and never reveal the jump target', async () => {
    const el = await render('de', 'anfrage-assistent', true);
    const levels = Array.from(el.querySelectorAll('h1, h2, h3')).map((h) => Number(h.tagName[1]));
    levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
    const section = el.querySelector('#beispiel');
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map((d) => d.nativeElement as Element);
    expect(revealed.some((r) => r.contains(el.querySelector('app-enquiry-screens')))).toBe(false);
    expect(revealed.some((r) => r === section || r.contains(section))).toBe(false);
    expect(revealed.filter((r) => section?.contains(r))).toHaveLength(6);
  });
});
