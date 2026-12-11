/**
 * Text rules for website copy, as pure functions plus plain data.
 *
 * The real files are scanned by src/app/i18n/text-rules.spec.ts, so the check runs
 * inside `ng test` and with it inside `guardian verify`. To extend it, edit the data
 * at the bottom (TEXT_SCAN, TEXT_EXCEPTIONS); the rules need no change.
 *
 * KI (AI) itself is named plainly on the site since 2026-12-11 ("die KI liest die
 * Rechnung"). What stays forbidden is the hype around it: the `hype` rule catches the
 * buzzwords and promises in HYPE_WORDS, in German and English.
 * Keep this file free of non-erasable TypeScript syntax (no enums, no namespaces).
 */
import { namesOwner } from './owner-name';

export type RuleId = 'dash' | 'currency' | 'hype' | 'owner';

export interface Violation {
  rule: RuleId;
  /** 1-based line number. */
  line: number;
  /** The offending text, for the failure message. */
  match: string;
}

/** A whole rule switched off for one file. The reason is mandatory. */
export interface RuleException {
  file: string;
  rule: RuleId;
  reason: string;
}

export interface TextRuleConfig {
  exceptions: readonly RuleException[];
}

/** What gets scanned: every file with one of the extensions directly inside a folder. */
export interface ScanTarget {
  /** Folder relative to the repository root. May be missing: that is a pass. */
  dir: string;
  extensions: readonly string[];
  /** Files in the folder that are not scanned, e.g. specs. */
  skipSuffixes: readonly string[];
}

type Finder = (line: string) => string | undefined;

const DASH = /[–—]/;
const CURRENCY = /€|\bEUR\b|\bEuros?\b/i;
/**
 * Buzzwords and promises around AI, German and English. Matched at the start of a word
 * and in any case, so inflected forms count too ("vollautomatische", "Revolutionäres").
 * Spaces or hyphens inside a phrase may vary ("game changing", "AI powered").
 */
export const HYPE_WORDS: readonly string[] = [
  'vollautomatisch',
  'revolutionär',
  'bahnbrechend',
  'KI-gestützt',
  'KI-basiert',
  'KI-Power',
  'magisch',
  'fully automatic',
  'revolutionary',
  'game-changing',
  'AI-powered',
  'cutting-edge',
];

const escape = (word: string): string => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* A letter or digit before the word means it is part of another word. Not `\b`: in
   JavaScript only ASCII letters are word characters, so an umlaut right before a
   listed word would count as the start of a word. */
const HYPE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${HYPE_WORDS.map((w) => escape(w).replace(/[ -]/g, '[\\s-]?')).join('|')})`,
  'iu',
);

const firstMatch = (pattern: RegExp, line: string): string | undefined => pattern.exec(line)?.[0];

const findDash: Finder = (line) => firstMatch(DASH, line);
const findCurrency: Finder = (line) => firstMatch(CURRENCY, line);
const findHype: Finder = (line) => firstMatch(HYPE, line);
const findOwner: Finder = (line) => (namesOwner(line) ? line.trim() : undefined);

const FINDERS: Record<RuleId, Finder> = {
  dash: findDash,
  currency: findCurrency,
  hype: findHype,
  owner: findOwner,
};

export const RULE_IDS = Object.keys(FINDERS) as RuleId[];

/** One rule over one text, no exceptions applied. Pure. */
export function checkRule(rule: RuleId, text: string): Violation[] {
  const found: Violation[] = [];
  text.split(/\r?\n/).forEach((line, index) => {
    const match = FINDERS[rule](line);
    if (match) found.push({ rule, line: index + 1, match });
  });
  if (rule === 'owner' && found.length === 0 && namesOwner(text)) {
    found.push({ rule, line: 1, match: 'owner name spread over several lines' });
  }
  return found;
}

/** All rules over one file's text, honouring the exceptions for that file. Pure. */
export function checkText(file: string, text: string, config: TextRuleConfig): Violation[] {
  const skipped = new Set(config.exceptions.filter((e) => e.file === file).map((e) => e.rule));
  const violations: Violation[] = [];
  for (const rule of RULE_IDS) {
    if (!skipped.has(rule)) violations.push(...checkRule(rule, text));
  }
  return violations;
}

/** Reads like a failure message: file:line, rule, the text. */
export function describeViolation(file: string, violation: Violation): string {
  return `${file}:${violation.line} [${violation.rule}] ${violation.match}`;
}

/** Whether the data itself is sound: every entry carries a reason. */
export function configProblems(config: TextRuleConfig): string[] {
  const problems: string[] = [];
  for (const e of config.exceptions) {
    if (!e.reason.trim()) problems.push(`exception ${e.file}/${e.rule} has no reason`);
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Data. Extend here. TEXT_SCAN lists the folders of the newer sections. The older files
// (de.ts, en.ts, de-handwerker.ts, blog-data.ts, index.html) are scanned one by one,
// with their allowances, from src/testing/existing-copy.ts.
// ---------------------------------------------------------------------------

export const TEXT_SCAN: readonly ScanTarget[] = [
  { dir: 'src/app/i18n/sections', extensions: ['.ts'], skipSuffixes: ['.spec.ts'] },
];

export const TEXT_EXCEPTIONS: readonly RuleException[] = [
  {
    file: 'savings-calc.de.ts',
    rule: 'currency',
    reason: 'The one savings example on the site names an amount in euros.',
  },
  {
    file: 'savings-calc.en.ts',
    rule: 'currency',
    reason: 'The one savings example on the site names an amount in euros.',
  },
];

export const TEXT_RULE_CONFIG: TextRuleConfig = {
  exceptions: TEXT_EXCEPTIONS,
};
