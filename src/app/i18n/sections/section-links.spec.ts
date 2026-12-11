import { describe, it, expect } from 'vitest';
import routesJson from '../routes.json';
import { PageKey, pagePathFor } from '../route-map';
import { Lang, SUPPORTED_LOCALES } from '../translations';
import * as aboutDe from './about.de';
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
import * as helpPanelButtonDe from './help-panel-button.de';
import * as helpPanelButtonEn from './help-panel-button.en';
import * as helpPanelDe from './help-panel.de';
import * as helpPanelEn from './help-panel.en';
import * as heroDe from './hero.de';
import * as heroEn from './hero.en';
import * as intakeDemoDe from './intake-demo.de';
import * as intakeDemoEn from './intake-demo.en';
import * as intakeDemoBueroDe from './intake-demo-buero.de';
import * as intakeDemoBueroEn from './intake-demo-buero.en';
import * as intakeDemoHandelDe from './intake-demo-handel.de';
import * as intakeDemoHandelEn from './intake-demo-handel.en';
import * as intakeDemoHandwerkDe from './intake-demo-handwerk.de';
import * as intakeDemoHandwerkEn from './intake-demo-handwerk.en';
import * as intakeDemoKurierDe from './intake-demo-kurier.de';
import * as intakeDemoKurierEn from './intake-demo-kurier.en';
import * as questionsDe from './questions.de';
import * as questionsEn from './questions.en';
import * as referencesPageDe from './references-page.de';
import * as referencesPageEn from './references-page.en';
import * as referencesStripDe from './references-strip.de';
import * as referencesStripEn from './references-strip.en';
import * as safetyDe from './safety.de';
import * as safetyEn from './safety.en';
import * as savingsCalcDe from './savings-calc.de';
import * as savingsCalcEn from './savings-calc.en';
import * as screensEnquiryDe from './screens-enquiry.de';
import * as screensEnquiryEn from './screens-enquiry.en';
import * as screensKnowledgeDe from './screens-knowledge.de';
import * as screensKnowledgeEn from './screens-knowledge.en';
import * as screensOfficeDe from './screens-office.de';
import * as screensOfficeEn from './screens-office.en';
import * as screensDe from './screens.de';
import * as screensEn from './screens.en';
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
  'help-panel-button.de.ts': helpPanelButtonDe,
  'help-panel-button.en.ts': helpPanelButtonEn,
  'help-panel.de.ts': helpPanelDe,
  'help-panel.en.ts': helpPanelEn,
  'hero.de.ts': heroDe,
  'hero.en.ts': heroEn,
  'intake-demo.de.ts': intakeDemoDe,
  'intake-demo.en.ts': intakeDemoEn,
  'intake-demo-buero.de.ts': intakeDemoBueroDe,
  'intake-demo-buero.en.ts': intakeDemoBueroEn,
  'intake-demo-handel.de.ts': intakeDemoHandelDe,
  'intake-demo-handel.en.ts': intakeDemoHandelEn,
  'intake-demo-handwerk.de.ts': intakeDemoHandwerkDe,
  'intake-demo-handwerk.en.ts': intakeDemoHandwerkEn,
  'intake-demo-kurier.de.ts': intakeDemoKurierDe,
  'intake-demo-kurier.en.ts': intakeDemoKurierEn,
  'questions.de.ts': questionsDe,
  'questions.en.ts': questionsEn,
  'references-page.de.ts': referencesPageDe,
  'references-page.en.ts': referencesPageEn,
  'references-strip.de.ts': referencesStripDe,
  'references-strip.en.ts': referencesStripEn,
  'safety.de.ts': safetyDe,
  'safety.en.ts': safetyEn,
  'savings-calc.de.ts': savingsCalcDe,
  'savings-calc.en.ts': savingsCalcEn,
  'screens-enquiry.de.ts': screensEnquiryDe,
  'screens-enquiry.en.ts': screensEnquiryEn,
  'screens-knowledge.de.ts': screensKnowledgeDe,
  'screens-knowledge.en.ts': screensKnowledgeEn,
  'screens-office.de.ts': screensOfficeDe,
  'screens-office.en.ts': screensOfficeEn,
  'screens.de.ts': screensDe,
  'screens.en.ts': screensEn,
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
    const onDisk = fs.readdirSync('src/app/i18n/sections').filter(f => /\.(de|en)\.ts$/.test(f)).sort();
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
