import { describe, it, expect } from 'vitest';
import { SolutionPageText } from './solution-page';
import { Lang } from '../i18n/translations';
import { safetyDe } from '../i18n/sections/safety.de';
import { safetyEn } from '../i18n/sections/safety.en';
import { firstStepsDe } from '../i18n/sections/first-steps.de';
import { firstStepsEn } from '../i18n/sections/first-steps.en';
import { firstCallDe } from '../i18n/sections/first-call.de';
import { firstCallEn } from '../i18n/sections/first-call.en';
import { contactDe } from '../i18n/sections/contact.de';
import { contactEn } from '../i18n/sections/contact.en';
import { solutionEnquiryDe } from '../i18n/sections/solution-enquiry.de';
import { solutionEnquiryEn } from '../i18n/sections/solution-enquiry.en';
import { solutionOfficeDe } from '../i18n/sections/solution-office.de';
import { solutionOfficeEn } from '../i18n/sections/solution-office.en';
import { solutionKnowledgeDe } from '../i18n/sections/solution-knowledge.de';
import { solutionKnowledgeEn } from '../i18n/sections/solution-knowledge.en';
import { TEXT_RULE_CONFIG, TEXT_SCAN, checkText } from '../../testing/text-rules';
import { SOLUTION_PAGE_CASES, SOLUTION_PAGE_ROWS, allTexts } from '../../testing/solution-pages';

/**
 * The specs are typed without @types/node, so the Node modules are reached through
 * process.getBuiltinModule (Node 22.3+) and described by the little we use of them.
 */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
}
const nodeProcess = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = nodeProcess.getBuiltinModule('node:fs');

/** Source of a text file with its string concatenations joined, so a split literal reads whole. */
const source = (file: string): string =>
  fs.readFileSync(`${nodeProcess.cwd()}/src/app/i18n/sections/${file}`, 'utf8').replace(/'\s*\+\s*'/g, '');

const HOME = {
  de: { safety: safetyDe, steps: firstStepsDe, contact: contactDe, call: firstCallDe },
  en: { safety: safetyEn, steps: firstStepsEn, contact: contactEn, call: firstCallEn },
} as const;

/**
 * What each page takes from the home page where it fits and replaces where it does
 * not. The knowledge assistant is a tool for the own team: the home page's promise
 * about customers ("honestly labelled") does not fit it, and its build takes three to
 * four weeks, not two to four. The office assistant may bring a whole application with
 * it, so its build line names no weeks at all.
 */
const OWN: Record<string, { safetyFromHome: number[]; buildLine?: Record<Lang, string> }> = {
  'anfrage-assistent': { safetyFromHome: [1, 2] },
  'buero-assistent': {
    safetyFromHome: [1, 2],
    buildLine: { de: 'Mit festem Termin', en: 'With a fixed date' },
  },
  'wissens-assistent': {
    safetyFromHome: [1],
    buildLine: { de: 'Meistens drei bis vier Wochen', en: 'Usually three to four weeks' },
  },
};

/** The home page texts a solution page shows word for word: they must come from the home page files. */
function homeLiterals(lang: Lang): string[] {
  const { safety, steps, contact, call } = HOME[lang];
  return [
    steps.heading, call.title, call.sub,
    ...steps.steps.flatMap(s => [s.title, s.sub, s.link?.label ?? '']),
    ...safety.statements.slice(1).flatMap(s => [s.title, s.body]),
    contact.primary, contact.secondary,
  ].filter(Boolean);
}

describe.each(SOLUTION_PAGE_ROWS)('texts of %s in %s', (_, lang, page) => {
  const t: SolutionPageText = page.texts[lang];
  const home = HOME[lang];
  const file = `${page.file}.${lang}.ts`;

  it('follow the text rules and are scanned with the section files', () => {
    expect(TEXT_SCAN.some(target => target.dir === 'src/app/i18n/sections' && target.extensions.includes('.ts'))).toBe(true);
    // The safety points taken from the home page are checked with the home page's file.
    const own = { ...t, safety: { ...t.safety, items: t.safety.items.filter(p => !home.safety.statements.some(s => s === p)) } };
    expect(checkText(file, JSON.stringify(own), TEXT_RULE_CONFIG)).toEqual([]);
    expect(JSON.stringify(own)).not.toMatch(/ - |\bKI\b|\bAI\b|künstliche|artificial/i);
  });

  it('keep the description short enough for a search result, with the place', () => {
    expect(t.metaDescription.length).toBeLessThanOrEqual(155);
    expect(t.metaDescription).toContain('Siegburg');
    expect(t.metaTitle).toMatch(/\| Softlyx$/);
    expect(t.metaTitle.startsWith(t.name)).toBe(true);
  });

  it('start with the free call, then take the steps of the home page from its file', () => {
    expect(t.steps.heading).toBe(home.steps.heading);
    expect(t.steps.eyebrow).toBe(home.steps.eyebrow);
    expect(t.steps.items.map(s => s.number)).toEqual(['01', '02', '03', '04']);
    expect([t.steps.items[0].title, t.steps.items[0].sub, t.steps.items[0].link]).toEqual([home.call.title, home.call.sub, undefined]);
    const own = OWN[page.key].buildLine?.[lang];
    expect(t.steps.items.slice(1).map(s => [s.title, s.sub, s.link])).toEqual(
      home.steps.steps.map((s, i) => [s.title, i === 1 && own ? own : s.sub, s.link]),
    );
  });

  it('take from the home page the safety points that fit the page and write their own for the rest', () => {
    const fromHome = OWN[page.key].safetyFromHome;
    expect(t.safety.items.length).toBe(3);
    t.safety.items.forEach((item, i) => {
      if (fromHome.includes(i)) expect(item).toBe(home.safety.statements[i]);
      else expect(home.safety.statements.map(s => s.title)).not.toContain(item.title);
    });
    expect(t.safety.eyebrow).toBe(home.safety.eyebrow);
  });

  it('name the two actions like the contact section of the home page', () => {
    expect(t.actions.primary).toBe(home.contact.primary);
    expect(t.actions.secondary).toBe(home.contact.secondary);
  });

  it('bind the home page texts instead of copying them into the file', () => {
    const own = source(file);
    for (const literal of homeLiterals(lang)) expect(own, literal).not.toContain(`'${literal}'`);
  });

  it('answer the cost question without an amount: a price range after the check, then a fixed price and date', () => {
    const cost = t.questions.items.find(q => /kostet|cost/.test(q.question))?.answer ?? '';
    expect(cost).toMatch(lang === 'de' ? /Preisrahmen kennen Sie nach dem Digital-Check/ : /price range after the digital check/);
    expect(cost).toMatch(lang === 'de' ? /Angebot zum Festpreis, mit festem Termin/ : /quote for a fixed price, by a fixed date/);
    expect(t.steps.items[1].body).toMatch(lang === 'de' ? /in welchem Rahmen sich der Preis bewegt/ : /range its price/);
    expect(JSON.stringify(t)).not.toMatch(/\d+ ?(€|Euro|EUR)/i);
  });

  it('offer the free call of thirty minutes in the contact part', () => {
    expect(t.contact.lead).toMatch(lang === 'de' ? /dreißig Minuten, kostenlos/ : /thirty minutes, free of charge/);
  });

  it('have no demo text that could show while the switch is off', () => {
    expect(allTexts(t)).not.toContain(t.demo.heading);
    expect(allTexts(t)).not.toContain(t.demo.lead);
  });
});

describe('what each solution page promises', () => {
  it.each([
    ['de', solutionEnquiryDe, safetyDe],
    ['en', solutionEnquiryEn, safetyEn],
  ] as const)('the enquiry assistant answers itself, so it never claims that nothing goes out without an okay (%s)', (lang, t, home) => {
    const shown = allTexts(t).join(' ');
    expect(shown).not.toContain(home.statements[0].title);
    expect(shown).not.toMatch(lang === 'de' ? /nichts geht ohne/i : /nothing goes out without/i);
    expect(t.safety.items[0].title).toBe(lang === 'de' ? 'Verbindliches nur mit Ihrem Okay' : 'Nothing binding without your say-so');
    expect(t.safety.items[0].body).toMatch(lang === 'de' ? /Angebote, Termine und Zusagen gehen erst raus/ : /Quotes, appointments and promises/);
    expect(t.metaDescription).not.toMatch(/prüfen und schicken ab|check it and send it/i);
  });

  it.each([
    ['de', solutionEnquiryDe, /über Ihre Website/, /auf Wunsch auch per Mail/],
    ['en', solutionEnquiryEn, /through your website/, /if you wish those by email/],
  ] as const)('the enquiry assistant starts on the website, mail and messages only come later (%s)', (_, t, website, later) => {
    // It takes no phone calls, so no moment of the day may hinge on a ringing phone.
    expect(t.problem.moments.map(m => m.text).join(' ')).not.toMatch(/klingelt|rings/);
    expect(t.tasks.items[2].body).toMatch(later);
    // "No enquiry gets left behind" and "customers are not kept waiting" need the scope right below them.
    expect(t.benefits.items[0].body).toMatch(website);
    expect(t.benefits.items[2].body).toMatch(website);
  });

  it.each([
    ['de', solutionOfficeDe],
    ['en', solutionOfficeEn],
  ] as const)('the office assistant prepares drafts and the business sends them (%s)', (lang, t) => {
    expect(t.questions.items[0].question).toMatch(lang === 'de' ? /selbst/ : /itself/);
    expect(t.questions.items[0].answer).toMatch(lang === 'de' ? /^Nein\./ : /^No\./);
    expect(t.safety.items[0].body).toMatch(lang === 'de' ? /erst nach Ihrer Freigabe/ : /nothing is sent until you approve it/);
    expect(t.head.lead).toMatch(lang === 'de' ? /geben frei/ : /approve it/);
    expect(allTexts(t).join(' ')).not.toMatch(lang === 'de' ? /(er|Assistent) (schickt|verschickt|sendet) (es |ihn |sie )?(selbst|ab)\b/ : /\bit (sends|emails)\b/);
  });

  it.each([
    ['de', solutionKnowledgeDe],
    ['en', solutionKnowledgeEn],
  ] as const)('the knowledge assistant answers from the records, names the source and promises no infallibility (%s)', (lang, t) => {
    const shown = allTexts(t).join(' ');
    expect(t.tasks.items.map(p => p.title)).toContain(lang === 'de' ? 'Er sagt, wo es steht' : 'It shows where the answer is');
    expect(t.tasks.items.map(p => p.title)).toContain(lang === 'de' ? 'Er sagt, wenn er nichts findet' : 'It says when it finds nothing');
    const wrong = t.questions.items.find(q => (lang === 'de' ? /irren/ : /wrong/).test(q.question));
    expect(wrong?.answer).toMatch(lang === 'de' ? /^Ja,/ : /^Yes,/);
    expect(shown).not.toMatch(lang === 'de' ? /fehlerfrei|immer richtig|nie falsch|garantiert/i : /error-free|always right|never wrong|guarantee/i);
    // It answers the team itself, so the home page's promise about approval would be wrong here.
    expect(shown).not.toMatch(lang === 'de' ? /nichts geht ohne/i : /nothing goes out without/i);
    expect(t.safety.items[0].body).toMatch(lang === 'de' ? /freischalten/ : /give access to/);
  });

  it.each([
    ['de', solutionKnowledgeDe, { customers: 'Ihre Kunden wissen immer', source: 'Immer mit Quelle', weeks: 'Meistens drei bis vier Wochen' }],
    ['en', solutionKnowledgeEn, { customers: 'customers always know', source: 'Always with its source', weeks: 'Usually three to four weeks' }],
  ] as const)('the knowledge assistant promises a source instead of a word to customers, and names its own build time (%s)', (_, t, { customers, source, weeks }) => {
    // A tool for the own team: no promise about customers, but one about the source.
    expect(allTexts(t).join(' ')).not.toContain(customers);
    expect(t.safety.items[2].title).toBe(source);
    // Its build line is its own, and the body no longer says the same in other words.
    expect(t.steps.items[2].sub).toBe(weeks);
    expect(t.steps.items[2].body).not.toMatch(/drei bis vier Wochen|three to four weeks/);
  });

  it('marks the one example calculation as an example and leaves it out where the concept names no figures', () => {
    expect(solutionEnquiryDe.benefits.example?.label).toMatch(/Rechenbeispiel/);
    expect(solutionEnquiryDe.benefits.example?.text).toMatch(/^Angenommen/);
    expect(solutionEnquiryEn.benefits.example?.label).toMatch(/example/i);
    expect(solutionEnquiryEn.benefits.example?.text).toMatch(/^Say /);
    for (const t of [solutionOfficeDe, solutionOfficeEn, solutionKnowledgeDe, solutionKnowledgeEn]) {
      expect(t.benefits.example).toBeUndefined();
    }
  });
});

describe('the solution pages side by side', () => {
  /** Pieces that make a page its own: no two pages may share one of them. */
  const ownPieces = (t: SolutionPageText): string[] => [
    t.name, t.metaTitle, t.metaDescription, t.head.title, t.head.lead, t.actions.whatsappMessage,
    t.problem.heading, t.problem.lead ?? '', t.problem.cost, ...t.problem.moments.map(m => m.text),
    t.tasks.heading, ...t.tasks.items.map(p => p.title),
    ...t.steps.items.map(s => s.body), t.benefits.heading, ...t.benefits.items.map(p => p.title),
    t.safety.heading, t.safety.items[0].title, t.questions.heading, ...t.questions.items.map(q => q.question),
    t.contact.heading, t.contact.lead ?? '', t.demo.heading,
  ].filter(Boolean);

  it.each(['de', 'en'] as const)('each have their own moments, tasks and questions in %s', lang => {
    expect(SOLUTION_PAGE_CASES.length).toBeGreaterThanOrEqual(2);
    const seen = new Map<string, string>();
    for (const page of SOLUTION_PAGE_CASES) {
      for (const piece of ownPieces(page.texts[lang])) {
        expect(seen.get(piece), `"${piece}" on ${page.key} and ${seen.get(piece)}`).toBeUndefined();
        seen.set(piece, page.key);
      }
    }
  });

  it.each(['de', 'en'] as const)('each start their day at other times in %s', lang => {
    const times = SOLUTION_PAGE_CASES.flatMap(page => page.texts[lang].problem.moments.map(m => m.time));
    expect(new Set(times).size).toBe(times.length);
  });
});
