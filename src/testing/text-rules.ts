/**
 * Text rules for website copy, as pure functions plus plain data.
 *
 * The real files are scanned by src/app/i18n/text-rules.spec.ts, so the check runs
 * inside `ng test` and with it inside `guardian verify`. To extend it, edit the data
 * at the bottom (TEXT_SCAN, TEXT_EXCEPTIONS, KI_ALLOWLIST); the rules need no change.
 * Keep this file free of non-erasable TypeScript syntax (no enums, no namespaces).
 */
import { namesOwner } from './owner-name';

export type RuleId = 'dash' | 'currency' | 'ki' | 'owner';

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

/** One exact phrase that may use the otherwise forbidden KI wording in one file. */
export interface KiAllowance {
  file: string;
  phrase: string;
  reason: string;
}

export interface TextRuleConfig {
  exceptions: readonly RuleException[];
  kiAllowlist: readonly KiAllowance[];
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
const KI_WORDING = [
  /\bKI\b/,
  /künstliche[rnms]?\s+intelligenz/i,
  /\bAI\b/,
  /artificial\s+intelligence/i,
];

const firstMatch = (pattern: RegExp, line: string): string | undefined => pattern.exec(line)?.[0];

const findDash: Finder = (line) => firstMatch(DASH, line);
const findCurrency: Finder = (line) => firstMatch(CURRENCY, line);
const findKi: Finder = (line) => {
  for (const pattern of KI_WORDING) {
    const found = firstMatch(pattern, line);
    if (found) return found;
  }
  return undefined;
};
const findOwner: Finder = (line) => (namesOwner(line) ? line.trim() : undefined);

const FINDERS: Record<RuleId, Finder> = {
  dash: findDash,
  currency: findCurrency,
  ki: findKi,
  owner: findOwner,
};

export const RULE_IDS = Object.keys(FINDERS) as RuleId[];

/** Hides the allowed phrases (same length, so columns stay put) before the KI rule reads. */
function maskAllowed(text: string, phrases: readonly string[]): string {
  let masked = text;
  for (const phrase of phrases) masked = masked.split(phrase).join(' '.repeat(phrase.length));
  return masked;
}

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
  const phrases = config.kiAllowlist.filter((a) => a.file === file).map((a) => a.phrase);
  const violations: Violation[] = [];
  for (const rule of RULE_IDS) {
    if (skipped.has(rule)) continue;
    const subject = rule === 'ki' ? maskAllowed(text, phrases) : text;
    violations.push(...checkRule(rule, subject));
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
  for (const a of config.kiAllowlist) {
    if (!a.reason.trim() || !a.phrase.trim()) problems.push(`KI allowance in ${a.file} is incomplete`);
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
    file: 'area-pages.de.ts',
    rule: 'currency',
    reason: 'Names the client Euro Kurier; area-page.spec.ts checks that the pages name no amount.',
  },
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

/** Phrases that may use the KI wording. Empty on purpose: add file, exact phrase, reason. */
export const KI_ALLOWLIST: readonly KiAllowance[] = [
  {
    file: 'safety.de.ts',
    phrase: 'In vielen dieser Lösungen arbeitet künstliche Intelligenz.',
    reason: 'The safety section is the one place on the page that names the technology behind the solutions.',
  },
  {
    file: 'safety.de.ts',
    phrase: 'Wo eine KI antwortet, steht das auch da.',
    reason: 'The safety section promises that answers from the technology are labelled as such.',
  },
  {
    file: 'safety.en.ts',
    phrase: 'In many of these solutions, artificial intelligence does part of the work.',
    reason: 'The safety section is the one place on the page that names the technology behind the solutions.',
  },
  {
    file: 'safety.en.ts',
    phrase: 'Where an AI replies, it says so.',
    reason: 'The safety section promises that answers from the technology are labelled as such.',
  },
  {
    file: 'scene.de.ts',
    phrase: 'Wo es sinnvoll ist, arbeitet künstliche Intelligenz mit, die Entscheidung bleibt bei Ihnen.',
    reason: 'The scene names the technology behind it in one sentence, as the sales line on AI asks (concept 2026-12-19, section 9).',
  },
];

export const TEXT_RULE_CONFIG: TextRuleConfig = {
  exceptions: TEXT_EXCEPTIONS,
  kiAllowlist: KI_ALLOWLIST,
};
