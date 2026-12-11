import { describe, it, expect } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { OfficeScreens, SCREENS_OFFICE } from './office-screens';
import { memoWave, MEMO_PLAYED } from './office-memo/office-memo';
import { OFFER_CURRENCY, printedQuantity } from './office-offer/office-offer';
import { SCREENS_HEADING_ID } from '../screens-block/screens-block';
import { LangService } from '../../services/lang.service';
import { Reveal } from '../../motion/reveal/reveal';
import { formatAmount } from '../../intake-demo/money';
import type { Lang } from '../../i18n/translations';
import { screensDe } from '../../i18n/sections/screens.de';
import { screensEn } from '../../i18n/sections/screens.en';
import { intakeHandwerkDe } from '../../i18n/sections/intake-demo-handwerk.de';
import { intakeHandwerkEn } from '../../i18n/sections/intake-demo-handwerk.en';
import { host } from '../../../testing/fixture';
import { said } from '../../../testing/solution-pages';

const SHARED = { de: screensDe, en: screensEn } as const;
const HERO = { de: intakeHandwerkDe, en: intakeHandwerkEn } as const;
const SECONDS = { de: 'Sekunden', en: 'seconds' } as const;
const FOCUSABLE = 'a, button, input, select, textarea, summary, [tabindex], [contenteditable]';
const STRUCTURE = 'h1, h2, h3, h4, h5, h6, ul, ol, li, dl, dt, dd, table, figure, [role]';

let fixture: ComponentFixture<OfficeScreens>;

function render(lang: Lang): HTMLElement {
  TestBed.inject(LangService).applyRoute(lang, 'buero-assistent');
  fixture = TestBed.createComponent(OfficeScreens);
  fixture.detectChanges();
  return host(fixture);
}

/** Every string of the block's text, wherever it sits. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap((v) => strings(v));
  if (value && typeof value === 'object') return Object.values(value).flatMap((v) => strings(v));
  return [];
}

const pictures = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('[role="img"]'));
const numbers = (text: string): number[] => (text.match(/\d+/g) ?? []).map(Number);
/** "„Bad oben: …“" -> "Bad oben: …" */
const unquoted = (text: string): string => text.replace(/^[„“"]|[“”"]$/g, '');
/** "Mitschrift erstellt, 14:33" -> minutes of the day. */
const clock = (text: string): number => {
  const [h, m] = (text.match(/(\d{2}):(\d{2})/) ?? ['', 'NaN', 'NaN']).slice(1).map(Number);
  return h * 60 + m;
};

describe.each(['de', 'en'] as const)('OfficeScreens in %s', (lang) => {
  const t = SCREENS_OFFICE[lang];
  const offer = t.window.offer;
  const hero = HERO[lang];

  it('shows every text of the block and the shared label in this language', () => {
    const shown = said(render(lang));
    const pieces = [...strings(t), SHARED[lang].eyebrow];
    expect(pieces.length).toBeGreaterThan(60);
    for (const piece of pieces) {
      if (piece === t.phoneLabel || piece === t.windowLabel) continue;
      expect(shown).toContain(piece.replace(/\s+/g, ' '));
    }
  });

  it('heads the block with the label without a number, its own h2 and the lead', () => {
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

  it('offers each picture as one image with its text alternative, the window first on wide screens', () => {
    const el = render(lang);
    const [phone, desk] = pictures(el);
    expect(pictures(el)).toHaveLength(2);
    expect(phone.getAttribute('aria-label')).toBe(t.phoneLabel);
    expect(desk.getAttribute('aria-label')).toBe(t.windowLabel);
    expect(phone.querySelector('app-office-phone app-phone-frame')).not.toBeNull();
    expect(desk.querySelector('app-window-frame app-office-offer')).not.toBeNull();
    expect(el.querySelector('.show')?.classList.contains('show--reversed')).toBe(true);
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
    const fakes = Array.from(host(fixture).querySelectorAll('.fake, .book'));
    expect(fakes.map((f) => f.tagName)).toEqual(['SPAN', 'SPAN', 'SPAN']);
    expect(fakes.map((f) => said(f))).toEqual([t.phone.book, t.window.foot.edit, t.window.foot.approve]);
  });

  it('hides the pins and puts them where the captions point: voice note, phone, unclear line', () => {
    const el = render(lang);
    const pins = Array.from(el.querySelectorAll('.pin'));
    expect(pins.map((p) => said(p)).sort()).toEqual(['1', '2', '3']);
    for (const pin of pins) expect(pin.getAttribute('aria-hidden')).toBe('true');
    const pin = (n: string) => pins.find((p) => said(p) === n);
    expect(pin('1')?.closest('app-office-memo')).not.toBeNull();
    expect(pin('2')?.parentElement).toBe(pictures(el)[0]);
    expect(pin('3')?.closest('.row--unclear')).not.toBeNull();
  });

  it('tells the story in an ordered list of three captions, outside the pictures', () => {
    const el = render(lang);
    const items = Array.from(el.querySelectorAll('ol.caps > li'));
    expect(t.captions).toHaveLength(3);
    expect(items.map((li) => said(li))).toEqual(t.captions.map((c, i) => `${i + 1} ${c.title} ${c.text}`));
    for (const li of items) expect(li.closest('[role="img"]')).toBeNull();
  });

  it('reveals the head, both pictures and each caption, and carries no inline styles', () => {
    const el = render(lang);
    const revealed = fixture.debugElement.queryAll(By.directive(Reveal)).map((d) => d.nativeElement as Element);
    expect(revealed).toHaveLength(6);
    expect(revealed[0].classList.contains('sx-section__head')).toBe(true);
    expect(revealed.slice(1, 3)).toEqual(pictures(el));
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('adds up the quote: every row, the net amount, 19 % VAT and the total', () => {
    for (const row of offer.rows) {
      expect(Number.isInteger(row.unitCents) && Number.isInteger(row.totalCents)).toBe(true);
      expect(row.totalCents).toBe(Math.round(row.quantity * row.unitCents));
    }
    expect(offer.rows.reduce((sum, row) => sum + row.totalCents, 0)).toBe(offer.netCents);
    expect(offer.vatCents).toBe(Math.round(offer.netCents * 0.19));
    expect(offer.grossCents).toBe(offer.netCents + offer.vatCents);
  });

  it('prints the amounts with the money helper in clean columns, the currency only in the heads', () => {
    const el = render(lang);
    const rows = Array.from(el.querySelectorAll('.tr:not(.tr--head)'));
    expect(rows).toHaveLength(offer.rows.length);
    rows.forEach((row, i) => {
      const data = offer.rows[i];
      expect(said(row.querySelector('.c-pos'))).toBe(String(i + 1));
      expect(said(row.querySelector('.c-qty'))).toBe(printedQuantity(data, lang).replace(/\s+/g, ' '));
      expect(said(row.querySelector('.c-unit'))).toBe(formatAmount(data.unitCents, lang));
      expect(said(row.querySelector('.c-total'))).toBe(formatAmount(data.totalCents, lang));
      expect(row.classList.contains('is-marked')).toBe(!!data.flag);
    });
    const values = Array.from(el.querySelectorAll('.sum__value')).map((v) => said(v));
    expect(values).toEqual([offer.netCents, offer.vatCents, offer.grossCents].map((c) => formatAmount(c, lang)));
    const head = said(el.querySelector('.tr--head'));
    expect(head.split(OFFER_CURRENCY)).toHaveLength(3);
    expect(said(el.querySelector('app-office-offer')).replace(head, '')).not.toContain(OFFER_CURRENCY);
  });

  it('counts what it says: four rows of the quote, four lines to book, five lines with one unclear', () => {
    const el = render(lang);
    const lines = t.phone.slip.lines.length;
    expect(numbers(t.window.memo.steps[1])[0]).toBe(offer.rows.length);
    expect(numbers(t.phone.book)).toEqual([lines]);
    expect(numbers(t.phone.found)).toEqual([lines + 1, 1]);
    expect(el.querySelectorAll('.row:not(.row--unclear) svg')).toHaveLength(lines);
    expect(el.querySelectorAll('.row--unclear')).toHaveLength(1);
    expect(el.querySelectorAll('.note__row')).toHaveLength(lines + 1);
    expect(numbers(t.phone.unclear.qty)).toEqual(numbers(t.phone.slip.hand.qty));
    expect(offer.rows.filter((row) => row.flag)).toHaveLength(1);
  });

  it('plays as long as the first caption says, and shows the part already heard', () => {
    const el = render(lang);
    const [minutes, seconds] = numbers(t.window.memo.duration);
    expect(t.captions[0].text).toContain(`${minutes * 60 + seconds} ${SECONDS[lang]}`);
    expect(said(el.querySelector('.time'))).toBe(t.window.memo.duration);
    const bars = el.querySelectorAll('.wave rect');
    expect(bars).toHaveLength(memoWave().length);
    expect(el.querySelectorAll('.wave rect.is-played')).toHaveLength(Math.round(bars.length * MEMO_PLAYED));
  });

  it('tells the hero demo’s story: same voice note, quote, supplier and site', () => {
    const note = hero.note;
    expect(offer.id).toBe(note.id);
    expect(t.window.memo.duration).toBe(note.duration);
    expect(unquoted(t.window.memo.transcript)).toBe(note.transcript.map(unquoted).join(' '));
    expect(note.place.startsWith(offer.title)).toBe(true);
    expect(offer.to.endsWith(note.place.split(', ').at(-1) ?? '?')).toBe(true);
    expect(offer.rows).toHaveLength(note.positions.length);
    expect(offer.rows.findIndex((row) => row.flag)).toBe(note.positions.findIndex((p) => p.mark));
    expect(hero.invoice.supplier.startsWith(`${t.phone.slip.supplier} `)).toBe(true);
    expect(t.phone.target).toBe(hero.invoice.check.value);
    expect(clock(t.window.memo.steps[0])).toBeGreaterThan(clock(note.source));
    expect(clock(t.window.time)).toBeGreaterThan(clock(t.window.memo.steps[0]));
  });

  it('dates the quote, the window and the delivery note on the same day', () => {
    const day = offer.date.replace(/\s?2026$/, '');
    expect(t.window.time).toContain(day);
    expect(t.phone.slip.line.startsWith(offer.date)).toBe(true);
  });

  it('writes the title bar and the clock of the phone', () => {
    const el = render(lang);
    expect(said(el.querySelector('.bar__title'))).toBe(`${t.window.title} · ${t.window.context}`);
    expect(said(el.querySelector('.bar__time'))).toBe(t.window.time);
    expect(said(el.querySelector('.status__time'))).toBe(t.phone.time);
  });
});

describe('the drawn parts of the office block', () => {
  it('draws a fixed wave of even bars inside its drawing, the first part heard', () => {
    const wave = memoWave();
    expect(memoWave()).toEqual(wave);
    expect(wave).toHaveLength(44);
    for (const bar of wave) {
      expect(bar.height % 2).toBe(0);
      expect(bar.height).toBeGreaterThanOrEqual(4);
      expect(bar.y * 2 + bar.height).toBe(34);
      expect(bar.x + 3).toBeLessThanOrEqual(240);
    }
    expect(wave.findIndex((bar) => !bar.played)).toBe(17);
    expect(wave.slice(17).every((bar) => !bar.played)).toBe(true);
    expect(memoWave(10, 0.5).filter((bar) => bar.played)).toHaveLength(5);
  });

  it('prints a measured quantity with two decimals and a count without, unit kept on the same line', () => {
    const row = { item: 'x', quantity: 9, unit: 'm²', measured: true as const, unitCents: 1, totalCents: 9 };
    expect(printedQuantity(row, 'de')).toBe('9,00\u00a0m²');
    expect(printedQuantity(row, 'en')).toBe('9.00\u00a0m²');
    expect(printedQuantity({ ...row, quantity: 1, unit: 'St.', measured: undefined }, 'de')).toBe('1\u00a0St.');
  });
});

it('follows a language switch', () => {
  const el = render('de');
  expect(said(el.querySelector('h2'))).toBe(SCREENS_OFFICE.de.heading);
  expect(said(el.querySelector('.sum__total .sum__value'))).toBe('5.178,88');
  TestBed.inject(LangService).applyRoute('en', 'buero-assistent');
  fixture.detectChanges();
  expect(said(el.querySelector('h2'))).toBe(SCREENS_OFFICE.en.heading);
  expect(said(el.querySelector('.sum__total .sum__value'))).toBe('5,178.88');
  expect(said(el)).toContain(SCREENS_OFFICE.en.phone.unclear.text);
});
