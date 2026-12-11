import { describe, it, expect } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { EnquiryScreens, SCREENS_ENQUIRY } from './enquiry-screens';
import { SCREENS_HEADING_ID } from '../screens-block/screens-block';
import { LangService } from '../../services/lang.service';
import { Reveal } from '../../motion/reveal/reveal';
import type { Lang } from '../../i18n/translations';
import type { ScreensEnquiryText, ScreensInboxItem } from '../../i18n/sections/screens-enquiry.en';
import { screensDe } from '../../i18n/sections/screens.de';
import { screensEn } from '../../i18n/sections/screens.en';
import { intakeHandwerkDe } from '../../i18n/sections/intake-demo-handwerk.de';
import { intakeHandwerkEn } from '../../i18n/sections/intake-demo-handwerk.en';
import { host } from '../../../testing/fixture';
import { said } from '../../../testing/solution-pages';

const SHARED = { de: screensDe, en: screensEn } as const;
const HERO = { de: intakeHandwerkDe, en: intakeHandwerkEn } as const;
const FOCUSABLE = 'a, button, input, select, textarea, summary, [tabindex], [contenteditable]';
const STRUCTURE = 'h1, h2, h3, h4, h5, h6, ul, ol, li, dl, dt, dd, table, figure, [role]';

let fixture: ComponentFixture<EnquiryScreens>;

function render(lang: Lang): HTMLElement {
  TestBed.inject(LangService).applyRoute(lang, 'anfrage-assistent');
  fixture = TestBed.createComponent(EnquiryScreens);
  fixture.detectChanges();
  return host(fixture);
}

/** Every string of the block's text, wherever it sits; the kind of a state is no text. */
function strings(value: unknown, key = ''): string[] {
  if (typeof value === 'string') return key === 'kind' || key === 'from' ? [] : [value];
  if (Array.isArray(value)) return value.flatMap((v) => strings(v));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => strings(v, k));
  return [];
}

const pictures = (el: HTMLElement) => Array.from(el.querySelectorAll<HTMLElement>('[role="img"]'));
const openItem = (t: ScreensEnquiryText): ScreensInboxItem[] => t.window.items.filter((item) => item.open);
/** "Di 21:52" -> ["Di", "21:52"] */
const dayAndClock = (time: string): [string, string] => {
  const [day, clock] = time.split(' ');
  return [day, clock];
};

describe.each(['de', 'en'] as const)('EnquiryScreens in %s', (lang) => {
  const t = SCREENS_ENQUIRY[lang];

  it('shows every text of the block and the shared head in this language', () => {
    const shown = said(render(lang));
    const pieces = [...strings(t), SHARED[lang].eyebrow, SHARED[lang].heading];
    expect(pieces.length).toBeGreaterThan(60);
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
    expect(SCREENS_HEADING_ID).toBe('h-beispiel');
    expect(said(h2)).toBe(SHARED[lang].heading);
    expect(said(el.querySelector('.sx-lead'))).toBe(t.lead);
    expect(el.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(1);
  });

  it('offers each picture as one image with its text alternative', () => {
    const [phone, desk] = pictures(render(lang));
    expect(pictures(host(fixture))).toHaveLength(2);
    expect(phone.getAttribute('aria-label')).toBe(t.phoneLabel);
    expect(desk.getAttribute('aria-label')).toBe(t.windowLabel);
    expect(phone.querySelector('app-phone-frame')).not.toBeNull();
    expect(desk.querySelector('app-window-frame')).not.toBeNull();
    for (const label of [t.phoneLabel, t.windowLabel]) {
      expect(label.length).toBeGreaterThan(60);
      expect(label.split(/[.:]\s/).length).toBeLessThanOrEqual(3);
    }
  });

  it('keeps every picture free of anything to press, headings, lists and roles', () => {
    for (const picture of pictures(render(lang))) {
      expect(picture.querySelectorAll(FOCUSABLE)).toHaveLength(0);
      expect(picture.querySelectorAll(STRUCTURE)).toHaveLength(0);
    }
    const fakes = Array.from(host(fixture).querySelectorAll('.fake'));
    expect(fakes.map((f) => f.tagName)).toEqual(['SPAN', 'SPAN']);
    expect(fakes.map((f) => said(f))).toEqual([t.window.case.edit, t.window.case.send]);
  });

  it('hides the pins and ties them to the captions in order, one per picture spot', () => {
    const pins = Array.from(render(lang).querySelectorAll('.pin'));
    expect(pins.map((p) => said(p))).toEqual(['1', '2', '3']);
    for (const pin of pins) expect(pin.getAttribute('aria-hidden')).toBe('true');
    expect(pins[0].closest('[role="img"]')).toBe(pictures(host(fixture))[0]);
    expect(pins[1].closest('app-enquiry-list')).not.toBeNull();
    expect(pins[2].closest('.draft')).not.toBeNull();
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

  it('opens the one item whose name and time the open enquiry names', () => {
    const el = render(lang);
    const open = openItem(t);
    expect(open).toHaveLength(1);
    const [day, clock] = dayAndClock(open[0].time);
    expect(t.window.case.line).toContain(open[0].name);
    expect(t.window.case.line).toContain(day);
    expect(t.window.case.line).toMatch(new RegExp(`${clock}$`));
    const shownOpen = el.querySelectorAll('.item.is-open');
    expect(shownOpen).toHaveLength(1);
    expect(said(shownOpen[0].querySelector('.item__name'))).toBe(open[0].name);
  });

  it('counts as many new enquiries as the list holds', () => {
    const el = render(lang);
    expect(Number.parseInt(t.window.count, 10)).toBe(t.window.items.length);
    expect(el.querySelectorAll('.item')).toHaveLength(t.window.items.length);
    expect(said(el.querySelector('.side__count'))).toBe(t.window.count);
  });

  it('shows the same photos and the same evening in the chat, the list and the open enquiry', () => {
    const attachments = t.phone.messages.flatMap((m) => (m.attachment ? [m.attachment] : []));
    const [open] = openItem(t);
    expect(attachments).toHaveLength(1);
    expect(open.chips).toContain(attachments[0]);
    expect(t.window.case.rows.find((row) => row.file)?.value).toBe(attachments[0]);
    // The place in the open enquiry is the one the customer wrote, street included.
    expect(t.phone.messages[2].text).toContain(t.window.case.rows[0].value);
    expect(dayAndClock(open.time)[1]).toBe(t.phone.time);
    expect(t.phone.day).toContain(':');
    expect(t.phone.messages.map((m) => m.from)).toEqual(['customer', 'assistant', 'customer', 'assistant', 'customer', 'assistant']);
  });

  it('shows the morning of the hero demo: its enquiry is in the list, marked as there, and this case follows it', () => {
    const hero = HERO[lang].request;
    const item = t.window.items.find((i) => i.name === hero.title);
    expect(item?.time).toBe(hero.when);
    const flag = hero.rows.find((row) => row.mark)?.mark?.flag;
    expect(flag).toBeTruthy();
    expect(item?.state).toEqual({ kind: 'check', label: flag });
    expect(t.window.time.endsWith(hero.morning.split(' ')[1])).toBe(true);
    expect(t.window.time.startsWith(hero.morning.split(' ')[0])).toBe(true);
    const next = `A-${String(Number(hero.caseId.slice(2)) + 1).padStart(4, '0')}`;
    expect(t.window.case.line).toContain(next);
    const states = t.window.items.map((i) => i.state.kind);
    expect(states.filter((k) => k === 'check')).toHaveLength(1);
    expect(said(render(lang).querySelector('.chip--open'))).toBe(flag);
  });

  it('gives every list item three chips and shows title, context and both clocks', () => {
    const el = render(lang);
    for (const row of Array.from(el.querySelectorAll('.chips'))) expect(row.children.length).toBe(3);
    expect(said(el.querySelector('.bar__title'))).toBe(`${t.window.title} · ${t.window.context}`);
    expect(said(el.querySelector('.bar__time'))).toBe(t.window.time);
    expect(said(el.querySelector('.status__time'))).toBe(t.phone.time);
  });
});

it('follows a language switch', () => {
  const el = render('de');
  expect(said(el.querySelector('h2'))).toBe(screensDe.heading);
  TestBed.inject(LangService).applyRoute('en', 'anfrage-assistent');
  fixture.detectChanges();
  expect(said(el.querySelector('h2'))).toBe(screensEn.heading);
  expect(said(el)).toContain(SCREENS_ENQUIRY.en.window.case.draft);
});
