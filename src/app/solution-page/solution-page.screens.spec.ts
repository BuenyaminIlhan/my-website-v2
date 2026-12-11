import { describe, it, expect, afterEach } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { By } from '@angular/platform-browser';
import { SolutionPage } from './solution-page';
import { SOLUTION_SCREENS } from '../solution-screens/solution-screens-switch';
import { SCREENS_ENQUIRY } from '../solution-screens/enquiry-screens/enquiry-screens';
import { SCREENS_OFFICE } from '../solution-screens/office-screens/office-screens';
import { SCREENS_KNOWLEDGE } from '../solution-screens/knowledge-screens/knowledge-screens';
import type { ScreensBlockText } from '../i18n/sections/screens.en';
import { LangService } from '../services/lang.service';
import { Reveal } from '../motion/reveal/reveal';
import { PageKey } from '../i18n/route-map';
import { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';
import { SOLUTION_PAGE_CASES, SOLUTION_PAGE_ROWS, said } from '../../testing/solution-pages';

let fixture: ComponentFixture<SolutionPage>;

/** The block of each solution page: its element and its texts. */
const BLOCKS: readonly { key: PageKey; tag: string; texts: Record<Lang, ScreensBlockText> }[] = [
  { key: 'anfrage-assistent', tag: 'app-enquiry-screens', texts: SCREENS_ENQUIRY },
  { key: 'buero-assistent', tag: 'app-office-screens', texts: SCREENS_OFFICE },
  { key: 'wissens-assistent', tag: 'app-knowledge-screens', texts: SCREENS_KNOWLEDGE },
];
const BLOCK_ROWS = BLOCKS.flatMap((block) => (['de', 'en'] as const).map((lang) => [block.key, lang, block] as const));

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

/** The block's section: labelled by its h2, between the tasks and the steps. */
function expectPlace(section: Element): void {
  expect(section.getAttribute('aria-labelledby')).toBe('h-beispiel');
  expect(section.classList.contains('sx-section')).toBe(true);
  expect(section.previousElementSibling?.id).toBe('aufgaben');
  expect(section.nextElementSibling?.id).toBe('ablauf');
  expect(section.querySelector('#h-beispiel')?.tagName).toBe('H2');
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
    expect(el.querySelector(`${BLOCKS.map((b) => b.tag).join(', ')}, [role="img"]`)).toBeNull();
    expect(el.querySelector('#h-beispiel')).toBeNull();
  });

  it('have a block for every solution page, so no page can show an empty section', () => {
    expect(BLOCKS.map((b) => b.key)).toEqual(SOLUTION_PAGE_CASES.map((c) => c.key));
  });

  it.each(BLOCKS)('change nothing on $key outside their own section', async ({ key }) => {
    const off = markup(await render('de', key, false));
    TestBed.resetTestingModule();
    const on = await render('de', key, true);
    on.querySelector('#beispiel')?.remove();
    expect(markup(on)).toBe(off);
  });

  it.each(BLOCK_ROWS)('show the block on %s in %s, right after the tasks', async (key, lang, block) => {
    const el = await render(lang, key, true);
    const section = el.querySelector('section#beispiel');
    expect(section).not.toBeNull();
    expectPlace(section as Element);
    expect(section?.querySelector(block.tag)).not.toBeNull();
    for (const other of BLOCKS.filter((b) => b !== block)) expect(section?.querySelector(other.tag)).toBeNull();
    expect(said(section)).toContain(block.texts[lang].captions[2].text);
    expect(section?.querySelectorAll('[role="img"]')).toHaveLength(2);
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it.each(BLOCK_ROWS)('say in plain words on %s in %s that an AI does the work', async (key, lang) => {
    const section = (await render(lang, key, true)).querySelector('#beispiel');
    expect(said(section)).toMatch(lang === 'de' ? /\bKI\b/ : /\bAI\b/);
  });

  it.each(BLOCKS)('keep the headings of $key in order and never reveal the jump target', async ({ key, tag }) => {
    const el = await render('de', key, true);
    const levels = Array.from(el.querySelectorAll('h1, h2, h3')).map((h) => Number(h.tagName[1]));
    levels.forEach((level, i) => { if (i > 0) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
    const section = el.querySelector('#beispiel');
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map((d) => d.nativeElement as Element);
    expect(revealed.some((r) => r.contains(el.querySelector(tag)))).toBe(false);
    expect(revealed.some((r) => r === section || r.contains(section))).toBe(false);
    expect(revealed.filter((r) => section?.contains(r))).toHaveLength(6);
  });
});
