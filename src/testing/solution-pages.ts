import type { SolutionPageText } from '../app/solution-page/solution-page';
import type { PageKey } from '../app/i18n/route-map';
import type { Lang } from '../app/i18n/translations';
import { solutionEnquiryDe } from '../app/i18n/sections/solution-enquiry.de';
import { solutionEnquiryEn } from '../app/i18n/sections/solution-enquiry.en';
import { solutionOfficeDe } from '../app/i18n/sections/solution-office.de';
import { solutionOfficeEn } from '../app/i18n/sections/solution-office.en';
import { solutionKnowledgeDe } from '../app/i18n/sections/solution-knowledge.de';
import { solutionKnowledgeEn } from '../app/i18n/sections/solution-knowledge.en';
import { solutionEnquiryTr } from '../app/i18n/sections/solution-enquiry.tr';
import { solutionOfficeTr } from '../app/i18n/sections/solution-office.tr';
import { solutionKnowledgeTr } from '../app/i18n/sections/solution-knowledge.tr';

/** One solution page as the specs see it: written out here, not read from the code under test. */
export interface SolutionPageCase {
  key: PageKey;
  /** Slug per language, as it must appear in routes.json. */
  slugs: Record<Lang, string>;
  texts: Record<Lang, SolutionPageText>;
  /** Base name of the text files in src/app/i18n/sections. */
  file: string;
}

export const SOLUTION_PAGE_CASES: readonly SolutionPageCase[] = [
  {
    key: 'anfrage-assistent',
    slugs: { de: 'anfrage-assistent', en: 'enquiry-assistant', tr: 'talep-asistani' },
    texts: { de: solutionEnquiryDe, en: solutionEnquiryEn, tr: solutionEnquiryTr },
    file: 'solution-enquiry',
  },
  {
    key: 'buero-assistent',
    slugs: { de: 'buero-assistent', en: 'office-assistant', tr: 'ofis-asistani' },
    texts: { de: solutionOfficeDe, en: solutionOfficeEn, tr: solutionOfficeTr },
    file: 'solution-office',
  },
  {
    key: 'wissens-assistent',
    slugs: { de: 'wissens-assistent', en: 'knowledge-assistant', tr: 'bilgi-asistani' },
    texts: { de: solutionKnowledgeDe, en: solutionKnowledgeEn, tr: solutionKnowledgeTr },
    file: 'solution-knowledge',
  },
];

/** The languages of softlyx.de, where these specs render the pages. */
export type DeSiteLang = 'de' | 'en';

/** Every case in both languages of softlyx.de, for describe.each: [key, lang, case]. */
export const SOLUTION_PAGE_ROWS: readonly (readonly [PageKey, DeSiteLang, SolutionPageCase])[] = SOLUTION_PAGE_CASES.flatMap(
  c => (['de', 'en'] as const).map(lang => [c.key, lang, c] as const),
);

/** Text of an element with runs of white space folded, as a reader would hear it. */
export const said = (el: Element | null): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Every piece of text the page shows, in reading order. */
export function allTexts(t: SolutionPageText): string[] {
  const heads = [t.problem, t.tasks, t.steps, t.benefits, t.safety, t.questions, t.contact];
  const example = t.benefits.example;
  return [
    t.head.eyebrow, t.head.title, t.head.lead, t.actions.primary, t.actions.secondary,
    ...heads.flatMap(h => [h.eyebrowNumber, h.eyebrow, h.heading, h.lead ?? '']),
    ...t.problem.moments.flatMap(m => [m.time, m.text]), t.problem.cost,
    ...t.tasks.items.flatMap(p => [p.title, p.body]),
    ...t.steps.items.flatMap(s => [s.number, s.title, s.sub, s.body]),
    ...t.benefits.items.flatMap(p => [p.title, p.body]), example?.label ?? '', example?.text ?? '',
    ...t.safety.items.flatMap(p => [p.title, p.body]),
    ...t.questions.items.flatMap(q => [q.question, q.answer]),
  ].filter(Boolean);
}
