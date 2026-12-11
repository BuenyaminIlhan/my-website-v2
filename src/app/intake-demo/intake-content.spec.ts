import { describe, it, expect } from 'vitest';
import { INTAKE_SCENES, INTAKE_TEXT, summaryOf } from './intake-content';
import { FLOW_IDS, TRADE_IDS } from './intake-flow';
import { formatAmount, formatMoney } from './money';
import { checkRule } from '../../testing/text-rules';
import type { Lang } from '../i18n/translations';

const LANGS: readonly Lang[] = ['de', 'en'];

/** The shape of a value: keys, array lengths and types, with numbers kept as they are. */
function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shapeOf);
  if (typeof value === 'number') return value;
  if (typeof value !== 'object' || value === null) return typeof value;
  return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, shapeOf(v)]));
}

/** How many things a value marks for checking: every object with a `flag`. */
function marksIn(value: unknown): number {
  if (Array.isArray(value)) return value.reduce((n: number, item) => n + marksIn(item), 0);
  if (typeof value !== 'object' || value === null) return 0;
  const own = 'flag' in value ? 1 : 0;
  return own + Object.values(value).reduce((n: number, item) => n + marksIn(item), 0);
}

describe('intake demo content', () => {
  it.each(TRADE_IDS)('has all three flows for %s in both languages, with the same structure and numbers', (trade) => {
    for (const lang of LANGS) {
      const scenes = INTAKE_SCENES[lang][trade];
      for (const flow of FLOW_IDS) expect(scenes[flow], `${lang} ${trade} ${flow}`).toBeDefined();
    }
    expect(shapeOf(INTAKE_SCENES.en[trade])).toEqual(shapeOf(INTAKE_SCENES.de[trade]));
  });

  it('shares the labels in both languages with the same structure', () => {
    expect(shapeOf(INTAKE_TEXT.en)).toEqual(shapeOf(INTAKE_TEXT.de));
  });

  describe.each(TRADE_IDS)('the invoice of %s', (trade) => {
    const invoice = INTAKE_SCENES.de[trade].invoice;

    it('adds its lines up to the net amount', () => {
      expect(invoice.lines.reduce((sum, line) => sum + line.cents, 0)).toBe(invoice.netCents);
    });

    it('charges 19 % VAT and adds it up to the gross amount', () => {
      expect(invoice.vatCents).toBe(Math.round(invoice.netCents * 0.19));
      expect(invoice.netCents + invoice.vatCents).toBe(invoice.grossCents);
    });
  });

  it.each(TRADE_IDS.flatMap((trade) => FLOW_IDS.flatMap((flow) => LANGS.map((lang) => [lang, trade, flow] as const))))(
    'marks exactly one thing to check in %s %s %s',
    (lang, trade, flow) => {
      expect(marksIn(INTAKE_SCENES[lang][trade][flow])).toBe(1);
    },
  );

  it.each(TRADE_IDS)('shows the attachment of the %s enquiry in its record', (trade) => {
    for (const lang of LANGS) {
      const request = INTAKE_SCENES[lang][trade].request;
      const files = request.rows.filter((row) => row.file);
      expect(files.map((row) => row.value)).toEqual([request.attachment]);
    }
  });

  describe('text version', () => {
    const all = LANGS.flatMap((lang) => TRADE_IDS.flatMap((trade) => FLOW_IDS.map((flow) => [lang, trade, flow] as const)));

    it.each(all)('answers all four questions for %s %s %s', (lang, trade, flow) => {
      const summary = summaryOf(lang, trade, flow);
      expect(summary.items.map((item) => item.term)).toEqual(INTAKE_TEXT[lang].summary.terms);
      for (const item of summary.items) expect(item.text.trim().length, item.term).toBeGreaterThan(10);
    });

    it.each(all)('names the mark of %s %s %s and keeps the text rules', (lang, trade, flow) => {
      const summary = summaryOf(lang, trade, flow);
      const check = summary.items[3]?.text ?? '';
      const scene = INTAKE_SCENES[lang][trade][flow];
      const flags = JSON.stringify(scene).match(/"flag":"([^"]+)"/g) ?? [];
      expect(flags).toHaveLength(1);
      expect(check).toContain((flags[0] ?? '').slice(8, -1));
      const words = [summary.heading, ...summary.items.map((item) => item.text)].join('\n');
      for (const rule of ['dash', 'hype', 'owner'] as const) expect(checkRule(rule, words), rule).toEqual([]);
    });

    it('states the gross amount of the invoice as the record holds it', () => {
      expect(summaryOf('de', 'handwerk', 'invoice').items[1]?.text).toContain('371,28\u00a0€ brutto (312,00\u00a0€ netto)');
      expect(summaryOf('en', 'handwerk', 'invoice').items[1]?.text).toContain('€371.28 gross (€312.00 net)');
    });

    it('reads like the draft in German', () => {
      expect(summaryOf('de', 'handwerk', 'invoice').heading).toBe('Rechnung (Handwerk, Beispiel Sanitär und Heizung)');
      expect(summaryOf('de', 'kurier', 'note').items[3]?.text).toBe(
        'Palette außen beschädigt, Ware in Ordnung (1 Pal.), markiert mit „bitte prüfen“. Foto: 1 Bild vom Fahrer.',
      );
    });
  });
});

describe('money', () => {
  it('formats cents per language', () => {
    expect(formatAmount(37128, 'de')).toBe('371,28');
    expect(formatAmount(37128, 'en')).toBe('371.28');
    expect(formatAmount(123456789, 'de')).toBe('1.234.567,89');
    expect(formatAmount(123456789, 'en')).toBe('1,234,567.89');
    expect(formatAmount(690, 'de')).toBe('6,90');
    expect(formatAmount(-5, 'en')).toBe('-0.05');
  });

  it('puts the euro sign where each language writes it', () => {
    expect(formatMoney(37128, 'de')).toBe('371,28\u00a0€');
    expect(formatMoney(37128, 'en')).toBe('€371.28');
  });
});
