import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import type { Type } from '@angular/core';
import { IntakePaper } from './intake-paper/intake-paper';
import { IntakeChat } from './intake-chat/intake-chat';
import { IntakeVoice, intakeWave } from './intake-voice/intake-voice';
import { IntakeRecord, recordView } from './intake-record/intake-record';
import { INTAKE_SCENES, INTAKE_TEXT } from './intake-content';
import { FLOW_IDS, TRADE_IDS, lastStep } from './intake-flow';
import type { Lang } from '../i18n/translations';
import { host } from '../../testing/fixture';

/** Renders one part of the picture with the given inputs. */
function render<T>(type: Type<T>, inputs: Record<string, unknown>): HTMLElement {
  const fixture = TestBed.createComponent(type);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  fixture.detectChanges();
  return host(fixture);
}

/** Visible words; a non-breaking space stays what it is. */
const words = (el: Element | null | undefined): string => el?.textContent?.replace(/[ \t\n\r]+/g, ' ').trim() ?? '';

const paper = (lang: Lang, trade: (typeof TRADE_IDS)[number], step = lastStep('invoice'), running = false) =>
  render(IntakePaper, {
    invoice: INTAKE_SCENES[lang][trade].invoice, text: INTAKE_TEXT[lang], lang, tone: 'blue',
    step, running, reading: false,
  });

type Flow = (typeof FLOW_IDS)[number];
const record = (lang: Lang, trade: (typeof TRADE_IDS)[number], flow: Flow, at?: { step: number; running: boolean }) =>
  render(IntakeRecord, {
    flow, scenes: INTAKE_SCENES[lang][trade], text: INTAKE_TEXT[lang], lang,
    step: at?.step ?? lastStep(flow), running: at?.running ?? false,
  });

const FOCUSABLE = 'a, button, input, select, textarea, [tabindex]';

describe('intake demo picture', () => {
  describe('the invoice on paper', () => {
    it('prints the lines, the sums and the total with its currency', () => {
      const el = paper('de', 'handwerk');
      expect([...el.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map(words).join(' '))).toEqual([
        '12 m Kupferrohr 22 × 1,0 mm 112,80',
        '4 St. Pressbogen 90°, 22 mm 27,40',
        '2 St. Eckventil ½ Zoll 23,80',
        '1 St. Waschtischarmatur Einhebel 148,00',
      ]);
      expect([...el.querySelectorAll('.sheet__sum p')].map(words)).toEqual(['Netto 312,00', 'USt. 19 % 59,28', 'Gesamt 371,28\u00a0€']);
      expect(words(el.querySelector('.sheet__due'))).toBe('Zahlbar bis 17.12.2026 ohne Abzug.');
    });

    it('writes English amounts the English way', () => {
      const el = paper('en', 'handwerk');
      expect([...el.querySelectorAll('.sheet__sum p')].map(words)).toEqual(['Net 312.00', 'VAT 19% 59.28', 'Total €371.28']);
    });

    it('lights the fields the AI has read, the current one strongest', () => {
      const el = paper('de', 'handwerk', 4, true);
      const lit = [...el.querySelectorAll('[data-read].is-lit')].map((f) => f.getAttribute('data-read'));
      expect(lit).toEqual(['2', '3', '4']);
      expect(el.querySelector('.is-now')?.getAttribute('data-read')).toBe('4');
      const end = paper('de', 'handwerk');
      expect(end.querySelectorAll('[data-read].is-lit')).toHaveLength(6);
      expect(end.querySelector('.is-now')).toBeNull();
    });

    it('stays hidden before the mail has come in', () => {
      expect(paper('de', 'handwerk', -1, true).classList.contains('is-on')).toBe(false);
      expect(paper('de', 'handwerk', 0, true).classList.contains('is-on')).toBe(true);
    });
  });

  describe('the record', () => {
    it.each(TRADE_IDS)('books the gross amount of the %s invoice exactly as the paper states it', (trade) => {
      for (const lang of ['de', 'en'] as const) {
        const total = words(paper(lang, trade).querySelector('.sheet__sum p:last-child span:last-child'));
        const gross = INTAKE_TEXT[lang].invoice.fields.gross;
        const row = [...record(lang, trade, 'invoice').querySelectorAll('.row')].find((r) => words(r.querySelector('dt')) === gross);
        expect(words(row?.querySelector('dd'))).toBe(total);
      }
    });

    it.each(FLOW_IDS)('marks exactly one thing to check in every %s, in both languages', (flow) => {
      for (const lang of ['de', 'en'] as const) {
        for (const trade of TRADE_IDS) {
          const el = record(lang, trade, flow);
          expect(el.querySelectorAll('.flag'), `${lang} ${trade}`).toHaveLength(1);
          expect(el.querySelectorAll('.is-check'), `${lang} ${trade}`).toHaveLength(1);
        }
      }
    });

    it('fills the fields one by one and shows the mark only after the reading', () => {
      const el = record('de', 'handwerk', 'invoice', { step: 4, running: true });
      const filled = [...el.querySelectorAll('.row.is-on dt')].map((dt) => words(dt));
      expect(filled).toEqual(['Lieferant', 'Rechnungsnr.', 'Datum']);
      expect(el.querySelector('.flag.is-on')).toBeNull();
      expect(el.querySelector('.go.is-on')).toBeNull();
      const end = record('de', 'handwerk', 'invoice');
      expect(end.querySelectorAll('.row:not(.is-on)')).toHaveLength(0);
      expect(end.querySelector('.flag.is-on')).not.toBeNull();
      expect(end.querySelector('.go.is-on')).not.toBeNull();
    });

    it('lists the positions of the draft with the price source and the remark', () => {
      const el = record('de', 'handwerk', 'note');
      expect(el.querySelectorAll('.pos .row')).toHaveLength(4);
      expect(words(el.querySelector('.pos .row.is-check'))).toContain('Wandfliesen Duschbereich bis Decke');
      expect(words(el.querySelector('.pos .row.is-check .flag'))).toBe('bitte nachmessen');
      expect(words(el.querySelector('.pos__note'))).toBe('Notiert: WC bleibt, kommt nicht ins Angebot.');
    });

    it('shows the attachment of an enquiry as a file', () => {
      const el = record('de', 'handwerk', 'request');
      expect(words(el.querySelector('.file'))).toBe('1 Foto');
      expect(words(el.querySelector('.cap'))).toBe('In Ihrem System Mi 07:30, Vorgang A-0312');
    });

    it('draws the approve button without building one: nothing in it can be pressed or focused', () => {
      for (const flow of FLOW_IDS) {
        const el = record('de', 'handwerk', flow);
        expect(words(el.querySelector('.go__btn'))).toBe('Freigeben');
        expect(el.querySelector('.go__btn')?.tagName).toBe('SPAN');
        expect(el.querySelectorAll(FOCUSABLE)).toHaveLength(0);
      }
    });

    it('starts the invoice record at step 1 and the others at step 4', () => {
      const text = INTAKE_TEXT.de;
      const scenes = INTAKE_SCENES.de.kurier;
      expect(recordView('invoice', scenes, text, 'de').from).toBe(1);
      expect(recordView('request', scenes, text, 'de').from).toBe(4);
      expect(recordView('note', scenes, text, 'de').from).toBe(4);
    });
  });

  describe('the chat', () => {
    it('lets the messages come in one by one and names who speaks', () => {
      const request = INTAKE_SCENES.de.handwerk.request;
      const el = render(IntakeChat, { request, text: INTAKE_TEXT.de, step: 1 });
      const bubbles = [...el.querySelectorAll('.bubble')];
      expect(bubbles).toHaveLength(4);
      expect(bubbles.map((b) => b.classList.contains('is-on'))).toEqual([true, true, false, false]);
      expect(words(bubbles[1]?.querySelector('.bubble__who'))).toBe('Assistent');
      expect(words(bubbles[2]?.querySelector('.file'))).toBe('1 Foto');
      expect(el.querySelectorAll(FOCUSABLE)).toHaveLength(0);
    });
  });

  describe('the voice note', () => {
    const note = INTAKE_SCENES.de.handwerk.note;
    const voice = (step: number, reading: boolean) => render(IntakeVoice, { note, text: INTAKE_TEXT.de, step, reading });

    it('fills the wave while the AI listens and keeps it full afterwards', () => {
      expect(voice(0, false).querySelector('.wave')?.getAttribute('data-state')).toBe('rest');
      expect(voice(2, true).querySelector('.wave')?.getAttribute('data-state')).toBe('play');
      expect(voice(lastStep('note'), false).querySelector('.wave')?.getAttribute('data-state')).toBe('full');
    });

    it('writes the transcript at steps 2 and 3', () => {
      const lines = (step: number) => [...voice(step, true).querySelectorAll('.voice__line')].map((l) => l.classList.contains('is-on'));
      expect(lines(1)).toEqual([false, false]);
      expect(lines(2)).toEqual([true, false]);
      expect(lines(3)).toEqual([true, true]);
    });

    it('draws the same wave every time, inside its drawing', () => {
      const wave = intakeWave();
      expect(wave).toEqual(intakeWave());
      expect(wave).toHaveLength(48);
      for (const bar of wave) {
        expect(bar.height).toBeGreaterThanOrEqual(4);
        expect(bar.y).toBeGreaterThanOrEqual(0);
        expect(bar.y + bar.height).toBeLessThanOrEqual(34);
      }
    });
  });
});
