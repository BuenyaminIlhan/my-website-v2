import type { Lang } from '../i18n/translations';
import type { FlowId, TradeId } from './intake-flow';
import { intakeDemoDe } from '../i18n/sections/intake-demo.de';
import { intakeDemoEn, type IntakeDemoText, type IntakeTrade } from '../i18n/sections/intake-demo.en';
import { intakeHandwerkDe } from '../i18n/sections/intake-demo-handwerk.de';
import { intakeHandwerkEn } from '../i18n/sections/intake-demo-handwerk.en';
import { intakeKurierDe } from '../i18n/sections/intake-demo-kurier.de';
import { intakeKurierEn } from '../i18n/sections/intake-demo-kurier.en';
import { intakeHandelDe } from '../i18n/sections/intake-demo-handel.de';
import { intakeHandelEn } from '../i18n/sections/intake-demo-handel.en';
import { intakeBueroDe } from '../i18n/sections/intake-demo-buero.de';
import { intakeBueroEn } from '../i18n/sections/intake-demo-buero.en';
import { formatMoney } from './money';

/**
 * Every text and scene of the demo, by language. Only the demo's own components import
 * this file, so the twelve scenes travel in the demo's lazily loaded part, not in the
 * first load of the page.
 */
export const INTAKE_TEXT: Readonly<Record<Lang, IntakeDemoText>> = { de: intakeDemoDe, en: intakeDemoEn };

export const INTAKE_SCENES: Readonly<Record<Lang, Readonly<Record<TradeId, IntakeTrade>>>> = {
  de: { handwerk: intakeHandwerkDe, kurier: intakeKurierDe, handel: intakeHandelDe, buero: intakeBueroDe },
  en: { handwerk: intakeHandwerkEn, kurier: intakeKurierEn, handel: intakeHandelEn, buero: intakeBueroEn },
};

/** The text version of one scene: a heading and the four answers in the order of the steps. */
export interface IntakeSummary {
  readonly heading: string;
  readonly items: readonly { readonly term: string; readonly text: string }[];
}

/** Builds the text version of one scene from the same data the picture shows. Pure. */
export function summaryOf(lang: Lang, trade: TradeId, flow: FlowId): IntakeSummary {
  const text = INTAKE_TEXT[lang];
  const scenes = INTAKE_SCENES[lang][trade];
  const heading = text.summary.heading(text.flows[flow], text.trades[trade].label, scenes.firm);
  const answers = answersOf(text, scenes, flow, lang);
  return { heading, items: text.summary.terms.map((term, i) => ({ term, text: answers[i] ?? '' })) };
}

/** Enquiries and voice notes name no amount. */
const NO_MONEY = { net: '', gross: '' } as const;

function answersOf(text: IntakeDemoText, scenes: IntakeTrade, flow: FlowId, lang: Lang): string[] {
  const s = text.summary;
  if (flow === 'invoice') {
    const scene = scenes.invoice;
    const money = { net: formatMoney(scene.netCents, lang), gross: formatMoney(scene.grossCents, lang) };
    return [s.invoice.incoming(scene), s.invoice.read(scene, money), s.invoice.system(scene), s.invoice.check(scene)];
  }
  if (flow === 'request') {
    const scene = scenes.request;
    return [s.request.incoming(scene), s.request.read(scene, NO_MONEY), s.request.system(scene), s.request.check(scene)];
  }
  const scene = scenes.note;
  return [s.note.incoming(scene), s.note.read(scene, NO_MONEY), s.note.system(scene), s.note.check(scene)];
}
