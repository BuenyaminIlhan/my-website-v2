import { describe, it, expect } from 'vitest';
import routesJson from '../routes.json';
import { PageKey, pagePathFor } from '../route-map';
import { Lang, SUPPORTED_LOCALES } from '../translations';
import * as aboutDe from './about.de';
import * as areaPagesDe from './area-pages.de';
import * as areaPlacesDe from './area-places.de';
import * as aboutEn from './about.en';
import * as checkAssistantDe from './check-assistant.de';
import * as checkAssistantEn from './check-assistant.en';
import * as checkHandoffDe from './check-handoff.de';
import * as checkHandoffEn from './check-handoff.en';
import * as checkResultDe from './check-result.de';
import * as checkResultEn from './check-result.en';
import * as checkDe from './check.de';
import * as checkEn from './check.en';
import * as contactDe from './contact.de';
import * as contactEn from './contact.en';
import * as deskSwitchDe from './desk-switch.de';
import * as deskSwitchEn from './desk-switch.en';
import * as digitalCheckDe from './digital-check.de';
import * as digitalCheckEn from './digital-check.en';
import * as firstStepsDe from './first-steps.de';
import * as firstStepsEn from './first-steps.en';
import * as firstCallDe from './first-call.de';
import * as firstCallEn from './first-call.en';
import * as heroDe from './hero.de';
import * as offerDe from './offer.de';
import * as heroEn from './hero.en';
import * as questionsDe from './questions.de';
import * as sceneDe from './scene.de';
import * as reviewsDe from './reviews.de';
import * as caseHausvioDe from './case-hausvio.de';
import * as questionsEn from './questions.en';
import * as referencesPageDe from './references-page.de';
import * as referencesPageEn from './references-page.en';
import * as referencesStripDe from './references-strip.de';
import * as referencesStripEn from './references-strip.en';
import * as safetyDe from './safety.de';
import * as safetyEn from './safety.en';
import * as savingsCalcDe from './savings-calc.de';
import * as savingsCalcEn from './savings-calc.en';
import * as shellDe from './shell.de';
import * as shellEn from './shell.en';
import * as softwarePageDe from './software-page.de';
import * as softwarePageEn from './software-page.en';
import * as softwareDe from './software.de';
import * as softwareEn from './software.en';
import * as solutionEnquiryDe from './solution-enquiry.de';
import * as solutionEnquiryEn from './solution-enquiry.en';
import * as solutionKnowledgeDe from './solution-knowledge.de';
import * as solutionKnowledgeEn from './solution-knowledge.en';
import * as solutionOfficeDe from './solution-office.de';
import * as solutionOfficeEn from './solution-office.en';
import * as solutionsDe from './solutions.de';
import * as solutionsEn from './solutions.en';
import * as voiceNoteDe from './voice-note.de';
import * as voiceNoteEn from './voice-note.en';
import * as aboutTr from './about.tr';
import * as areaPagesIcEgeTr from './area-pages-ic-ege.tr';
import * as areaPagesMarmaraTr from './area-pages-marmara.tr';
import * as areaPagesTr from './area-pages.tr';
import * as areaPlacesTr from './area-places.tr';
import * as checkAssistantTr from './check-assistant.tr';
import * as checkHandoffTr from './check-handoff.tr';
import * as checkResultTr from './check-result.tr';
import * as checkTr from './check.tr';
import * as contactTr from './contact.tr';
import * as deskSwitchTr from './desk-switch.tr';
import * as digitalCheckTr from './digital-check.tr';
import * as firstCallTr from './first-call.tr';
import * as firstStepsTr from './first-steps.tr';
import * as heroTr from './hero.tr';
import * as offerTr from './offer.tr';
import * as questionsTr from './questions.tr';
import * as sceneTr from './scene.tr';
import * as reviewsTr from './reviews.tr';
import * as caseHausvioTr from './case-hausvio.tr';
import * as referencesPageTr from './references-page.tr';
import * as referencesStripTr from './references-strip.tr';
import * as safetyTr from './safety.tr';
import * as savingsCalcTr from './savings-calc.tr';
import * as shellTr from './shell.tr';
import * as softwarePageTr from './software-page.tr';
import * as softwareTr from './software.tr';
import * as solutionEnquiryTr from './solution-enquiry.tr';
import * as solutionKnowledgeTr from './solution-knowledge.tr';
import * as solutionOfficeTr from './solution-office.tr';
import * as solutionsTr from './solutions.tr';
import * as voiceNoteTr from './voice-note.tr';

/**
 * The specs are typed without @types/node, so the Node modules are reached through
 * process.getBuiltinModule (Node 22.3+) and described by the little we use of them.
 */
interface NodeBuiltins {
  getBuiltinModule(id: 'node:fs'): { readdirSync(path: string): string[] };
}
const fs = (globalThis as unknown as { process: NodeBuiltins }).process.getBuiltinModule('node:fs');

/** Every text file of the sections, by file name; a new file must be added here. */
const SECTION_TEXTS: Record<string, unknown> = {
  'about.de.ts': aboutDe,
  'about.en.ts': aboutEn,
  'area-pages.de.ts': areaPagesDe,
  'area-places.de.ts': areaPlacesDe,
  'check-assistant.de.ts': checkAssistantDe,
  'check-assistant.en.ts': checkAssistantEn,
  'check-handoff.de.ts': checkHandoffDe,
  'check-handoff.en.ts': checkHandoffEn,
  'check-result.de.ts': checkResultDe,
  'check-result.en.ts': checkResultEn,
  'check.de.ts': checkDe,
  'check.en.ts': checkEn,
  'contact.de.ts': contactDe,
  'contact.en.ts': contactEn,
  'desk-switch.de.ts': deskSwitchDe,
  'desk-switch.en.ts': deskSwitchEn,
  'digital-check.de.ts': digitalCheckDe,
  'digital-check.en.ts': digitalCheckEn,
  'first-call.de.ts': firstCallDe,
  'first-call.en.ts': firstCallEn,
  'first-steps.de.ts': firstStepsDe,
  'first-steps.en.ts': firstStepsEn,
  'hero.de.ts': heroDe,
  'offer.de.ts': offerDe,
  'hero.en.ts': heroEn,
  'questions.de.ts': questionsDe,
  'scene.de.ts': sceneDe,
  'reviews.de.ts': reviewsDe,
  'case-hausvio.de.ts': caseHausvioDe,
  'questions.en.ts': questionsEn,
  'references-page.de.ts': referencesPageDe,
  'references-page.en.ts': referencesPageEn,
  'references-strip.de.ts': referencesStripDe,
  'references-strip.en.ts': referencesStripEn,
  'safety.de.ts': safetyDe,
  'safety.en.ts': safetyEn,
  'savings-calc.de.ts': savingsCalcDe,
  'savings-calc.en.ts': savingsCalcEn,
  'shell.de.ts': shellDe,
  'shell.en.ts': shellEn,
  'software-page.de.ts': softwarePageDe,
  'software-page.en.ts': softwarePageEn,
  'software.de.ts': softwareDe,
  'software.en.ts': softwareEn,
  'solution-enquiry.de.ts': solutionEnquiryDe,
  'solution-enquiry.en.ts': solutionEnquiryEn,
  'solution-knowledge.de.ts': solutionKnowledgeDe,
  'solution-knowledge.en.ts': solutionKnowledgeEn,
  'solution-office.de.ts': solutionOfficeDe,
  'solution-office.en.ts': solutionOfficeEn,
  'solutions.de.ts': solutionsDe,
  'solutions.en.ts': solutionsEn,
  'voice-note.de.ts': voiceNoteDe,
  'voice-note.en.ts': voiceNoteEn,
  'about.tr.ts': aboutTr,
  'area-pages-ic-ege.tr.ts': areaPagesIcEgeTr,
  'area-pages-marmara.tr.ts': areaPagesMarmaraTr,
  'area-pages.tr.ts': areaPagesTr,
  'area-places.tr.ts': areaPlacesTr,
  'check-assistant.tr.ts': checkAssistantTr,
  'check-handoff.tr.ts': checkHandoffTr,
  'check-result.tr.ts': checkResultTr,
  'check.tr.ts': checkTr,
  'contact.tr.ts': contactTr,
  'desk-switch.tr.ts': deskSwitchTr,
  'digital-check.tr.ts': digitalCheckTr,
  'first-call.tr.ts': firstCallTr,
  'first-steps.tr.ts': firstStepsTr,
  'hero.tr.ts': heroTr,
  'offer.tr.ts': offerTr,
  'questions.tr.ts': questionsTr,
  'scene.tr.ts': sceneTr,
  'reviews.tr.ts': reviewsTr,
  'case-hausvio.tr.ts': caseHausvioTr,
  'references-page.tr.ts': referencesPageTr,
  'references-strip.tr.ts': referencesStripTr,
  'safety.tr.ts': safetyTr,
  'savings-calc.tr.ts': savingsCalcTr,
  'shell.tr.ts': shellTr,
  'software-page.tr.ts': softwarePageTr,
  'software.tr.ts': softwareTr,
  'solution-enquiry.tr.ts': solutionEnquiryTr,
  'solution-knowledge.tr.ts': solutionKnowledgeTr,
  'solution-office.tr.ts': solutionOfficeTr,
  'solutions.tr.ts': solutionsTr,
  'voice-note.tr.ts': voiceNoteTr,
};

/** The fields through which a text names a page it links to. */
const PAGE_FIELDS = new Set(['page', 'pageKey']);

/** Every page a text names, with where in the text it does. */
function linkedPages(value: unknown, at = ''): { page: string; at: string }[] {
  if (Array.isArray(value)) return value.flatMap((item, i) => linkedPages(item, `${at}[${i}]`));
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, field]) =>
    PAGE_FIELDS.has(key) && typeof field === 'string'
      ? [{ page: field, at: `${at}.${key}` }]
      : linkedPages(field, `${at}.${key}`),
  );
}

/** The links of a text that would render without an address in its language. */
function linksWithoutAddress(text: unknown, lang: Lang): string[] {
  return linkedPages(text)
    .filter(({ page }) => !(page in routesJson.pages) || pagePathFor(page as PageKey, lang) === null)
    .map(({ page, at }) => `${at} -> ${page}`);
}

const langOf = (file: string): Lang => SUPPORTED_LOCALES.find(lang => file.endsWith(`.${lang}.ts`)) ?? 'de';

/* A link to a page the language does not have renders as an <a> without href: not
   operable, not announced as a link. No text does that today; this keeps it so. */
describe('links in the section texts', () => {
  it('covers every text file of the sections', () => {
    const onDisk = fs.readdirSync('src/app/i18n/sections').filter(f => /\.(de|en|tr)\.ts$/.test(f)).sort();
    expect(Object.keys(SECTION_TEXTS).sort()).toEqual(onDisk);
  });

  it('finds the pages the texts link to', () => {
    const all = Object.values(SECTION_TEXTS).flatMap(text => linkedPages(text).map(link => link.page));
    expect(all).toContain('digital-check');
    expect(all).toContain('wissens-assistent');
  });

  it.each(Object.keys(SECTION_TEXTS))('%s links only to pages its language has', file => {
    expect(linksWithoutAddress(SECTION_TEXTS[file], langOf(file))).toEqual([]);
  });

  it('catches a link to a page missing in the language, and an unknown page', () => {
    const text = { steps: [{ link: { page: 'blog', label: 'Guide' } }], more: { pageKey: 'no-such-page' } };
    expect(linksWithoutAddress(text, 'en')).toEqual(['.steps[0].link.page -> blog', '.more.pageKey -> no-such-page']);
    expect(linksWithoutAddress(text, 'de')).toEqual(['.more.pageKey -> no-such-page']);
  });
});
