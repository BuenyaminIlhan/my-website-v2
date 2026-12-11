import { describe, it, expect } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { KnowledgeScreens, SCREENS_KNOWLEDGE } from './knowledge-screens';
import { SCREENS_HEADING_ID } from '../screens-block/screens-block';
import { LangService } from '../../services/lang.service';
import { Reveal } from '../../motion/reveal/reveal';
import type { Lang } from '../../i18n/translations';
import { screensDe } from '../../i18n/sections/screens.de';
import { screensEn } from '../../i18n/sections/screens.en';
import { host } from '../../../testing/fixture';
import { said } from '../../../testing/solution-pages';

const SHARED = { de: screensDe, en: screensEn } as const;
const FOCUSABLE = 'a, button, input, select, textarea, summary, [tabindex], [contenteditable]';
const STRUCTURE = 'h1, h2, h3, h4, h5, h6, ul, ol, li, dl, dt, dd, table, figure, [role]';

let fixture: ComponentFixture<KnowledgeScreens>;

function render(lang: Lang): HTMLElement {
  TestBed.inject(LangService).applyRoute(lang, 'wissens-assistent');
  fixture = TestBed.createComponent(KnowledgeScreens);
  fixture.detectChanges();
  return host(fixture);
}

/** Every string of the block's text, wherever it sits; the kind of a source is no text. */
function strings(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return key === 'kind' || key === 'from' ? [] : [value];
  if (Array.isArray(value)) return value.flatMap((v) => strings(v));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, k));
  return [];
}

const pictures = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('[role="img"]'));
/** Every whole number in a text, in order: "S. 4" -> [4]. */
const numbers = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);

describe.each(['de', 'en'] as const)('KnowledgeScreens in %s', (lang) => {
  const t = SCREENS_KNOWLEDGE[lang];

  it('shows every text of the block and the shared label in this language', () => {
    const shown = said(render(lang));
    const pieces = [...strings(t), SHARED[lang].eyebrow];
    expect(pieces.length).toBeGreaterThan(40);
    for (const piece of pieces) {
      if (piece === t.phoneLabel || piece === t.windowLabel) continue;
      expect(shown).toContain(piece.replace(/\s+/g, ' '));
    }
  });

  it('heads the block with the label without a number, the h2 the section points to, and the lead', () => {
    const el = render(lang);
    const eyebrow = el.querySelector('.sx-eyebrow');
    expect(said(eyebrow)).toBe(SHARED[lang].eyebrow);
    expect(eyebrow?.querySelector('.sx-eyebrow__num')).toBeNull();
    const h2 = el.querySelector('h2');
    expect(h2?.id).toBe(SCREENS_HEADING_ID);
    expect(said(h2)).toBe(t.heading);
    expect(t.heading).not.toBe(SHARED[lang].heading);
    expect(said(el.querySelector('.sx-lead'))).toBe(t.lead);
    expect(el.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(1);
  });

  it('offers each picture as one image with its text alternative, the phone first', () => {
    const [phone, desk] = pictures(render(lang));
    expect(pictures(host(fixture))).toHaveLength(2);
    expect(phone.getAttribute('aria-label')).toBe(t.phoneLabel);
    expect(desk.getAttribute('aria-label')).toBe(t.windowLabel);
    expect(phone.querySelector('app-knowledge-phone app-phone-frame')).not.toBeNull();
    expect(desk.querySelector('app-window-frame app-knowledge-page')).not.toBeNull();
    expect(host(fixture).querySelector('.show--reversed')).toBeNull();
    for (const label of [t.phoneLabel, t.windowLabel]) {
      expect(label.length).toBeGreaterThan(60);
      expect(label.split(/[.:]\s/).length).toBeLessThanOrEqual(3);
    }
  });

  it('keeps every picture free of anything to press, headings, lists, tables and roles', () => {
    for (const picture of pictures(render(lang))) {
      expect(picture.querySelectorAll(FOCUSABLE)).toHaveLength(0);
      expect(picture.querySelectorAll(STRUCTURE)).toHaveLength(0);
    }
  });

  it('hides the pins and ties them to the captions in order, one per picture spot', () => {
    const pins = Array.from(render(lang).querySelectorAll('.pin'));
    expect(pins.map((p) => said(p))).toEqual(['1', '2', '3']);
    for (const pin of pins) expect(pin.getAttribute('aria-hidden')).toBe('true');
    expect(pins[0].closest('[role="img"]')).toBe(pictures(host(fixture))[0]);
    expect(pins[1].closest('app-knowledge-contents')).not.toBeNull();
    expect(pins[2].closest('.cite')).not.toBeNull();
    expect(pins[2].closest('app-knowledge-page')).not.toBeNull();
  });

  it('tells the story in an ordered list of three captions, outside the pictures', () => {
    const el = render(lang);
    const items = Array.from(el.querySelectorAll('ol.caps > li'));
    expect(t.captions).toHaveLength(3);
    expect(items.map((li) => said(li))).toEqual(t.captions.map((c, i) => `${i + 1} ${c.title} ${c.text}`));
    for (const li of items) {
      expect(li.closest('[role="img"]')).toBeNull();
      expect(li.querySelector('.caps__num')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('reveals the head, both pictures and each caption, and carries no inline styles', () => {
    const el = render(lang);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map((d) => d.nativeElement as Element);
    expect(revealed).toHaveLength(6);
    expect(revealed[0].classList.contains('sx-section__head')).toBe(true);
    expect(revealed.slice(1, 3)).toEqual(pictures(el));
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('names the page of the answer the same everywhere: source line, title bar, contents, chapter and foot', () => {
    const el = render(lang);
    const page = t.window.current;
    const source = t.phone.messages.flatMap((m) => (m.source?.kind === 'document' ? [m.source.label] : []));
    expect(source).toHaveLength(1);
    expect(numbers(source[0])).toEqual([page]);
    expect(numbers(t.window.time)[0]).toBe(page);
    expect(numbers(t.window.page.foot)).toEqual([page]);
    expect(t.window.contents[page - 1]).toBe(t.window.page.heading);
    expect(said(el.querySelector('.chapter'))).toBe(`${page} ${t.window.page.heading}`);
    expect(said(el.querySelector('.entry.is-on'))).toBe(`${page} ${t.window.page.heading}`);
    expect(el.querySelectorAll('.entry.is-on')).toHaveLength(1);
    expect(el.querySelectorAll('.entry')).toHaveLength(t.window.contents.length);
    expect(numbers(t.window.time)[1]).toBeGreaterThanOrEqual(page);
  });

  it('cites the answer at the time the phone shows, and the phone says the same morning', () => {
    const el = render(lang);
    expect(t.window.page.cite.endsWith(t.phone.time)).toBe(true);
    expect(said(el.querySelector('.status__time'))).toBe(t.phone.time);
    expect(t.phone.day.endsWith('11:04')).toBe(true);
    expect(said(el.querySelector('.bar__title'))).toBe(t.window.title);
    expect(said(el.querySelector('.bar__time'))).toBe(t.window.time);
  });

  it('finds the figures of the first answer in the highlighted passage and in the table', () => {
    const el = render(lang);
    const [, answer] = t.phone.messages;
    const { passage, table } = t.window.page;
    expect(numbers(answer.text).slice(0, 3)).toEqual([3, 25, 4]);
    expect(numbers(passage)).toEqual([21, 3, 25, 4]);
    const [first, second] = table.rows;
    expect(numbers(first[1]).at(-1)).toBe(3);
    expect(first[2]).toContain('25 °C');
    expect(numbers(second[1])[0]).toBe(4);
    expect(said(el.querySelector('.mark'))).toBe(passage);
    expect(passage).toContain('25 °C');
  });

  it('gives the second answer no source line, only the note that the question went on', () => {
    const el = render(lang);
    const answers = t.phone.messages.filter((m) => m.from === 'assistant');
    expect(answers.map((a) => a.source?.kind)).toEqual(['document', 'forwarded']);
    expect(t.phone.messages.filter((m) => m.from === 'employee').every((m) => !m.source)).toBe(true);
    const lines = Array.from(el.querySelectorAll('.src'));
    expect(lines).toHaveLength(2);
    expect(lines[0].classList.contains('src--none')).toBe(false);
    expect(lines[1].classList.contains('src--none')).toBe(true);
    expect(said(lines[1])).toBe(answers[1].source?.label);
    expect(t.phone.messages.map((m) => m.from)).toEqual(['employee', 'assistant', 'employee', 'assistant']);
  });

  it('draws the table with its head and two rows from plain blocks, three cells each', () => {
    const el = render(lang);
    const rows = Array.from(el.querySelectorAll('.table .tr'));
    expect(rows).toHaveLength(3);
    for (const row of rows) expect(row.children).toHaveLength(3);
    expect(rows[0].classList.contains('tr--head')).toBe(true);
    expect(rows.map((r) => Array.from(r.children).map((c) => said(c)))).toEqual([
      t.window.page.table.head,
      ...t.window.page.table.rows,
    ]);
  });

  it('keeps the title bar to the file name alone, so it fits one line', () => {
    const el = render(lang);
    expect(el.querySelector('.bar__context')).toBeNull();
    expect(el.querySelector('.win')?.classList.contains('win--tight')).toBe(true);
    expect(t.window.title).toBe('Arbeitsanweisung_Fussbodenheizung.pdf');
  });
});

it('follows a language switch', () => {
  const el = render('de');
  expect(said(el.querySelector('h2'))).toBe(SCREENS_KNOWLEDGE.de.heading);
  TestBed.inject(LangService).applyRoute('en', 'wissens-assistent');
  fixture.detectChanges();
  expect(said(el.querySelector('h2'))).toBe(SCREENS_KNOWLEDGE.en.heading);
  expect(said(el)).toContain(SCREENS_KNOWLEDGE.en.window.page.passage);
});
