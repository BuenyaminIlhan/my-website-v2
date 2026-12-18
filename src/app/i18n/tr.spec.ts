import { describe, it, expect } from 'vitest';
import { tr } from './tr';
import { checkTr } from './sections/check.tr';
import { softwarePageTr } from './sections/software-page.tr';
import { solutionOfficeTr } from './sections/solution-office.tr';
import { solutionEnquiryTr } from './sections/solution-enquiry.tr';
import { solutionKnowledgeTr } from './sections/solution-knowledge.tr';
import { digitalCheckTr } from './sections/digital-check.tr';
import { referencesPageTr } from './sections/references-page.tr';
import { checkRule } from '../../testing/text-rules';

/** Every string of a text object, with the path it sits at. */
function stringsOf(value: unknown, path = 'tr'): [string, string][] {
  if (typeof value === 'string') return [[path, value]];
  if (Array.isArray(value)) return value.flatMap((item, i) => stringsOf(item, `${path}[${i}]`));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => stringsOf(v, `${path}.${k}`));
  return [];
}

/*
 * The main Turkish texts, taken over from the former softlyx.tr (2026-12-18). They live
 * outside the sections folder, so the text rules of text-rules.spec.ts do not reach them.
 */
describe('Turkish main texts', () => {
  const all = stringsOf(tr);

  it('follow the text rules: no dash, no currency, no owner name', () => {
    for (const rule of ['dash', 'currency', 'owner'] as const) {
      const broken = all.filter(([, text]) => checkRule(rule, text).length > 0).map(([path]) => path);
      expect(broken, rule).toEqual([]);
    }
  });

  it('no longer name the former domain', () => {
    expect(all.filter(([, text]) => text.includes('ilhan-buenyamin.com')).map(([path]) => path)).toEqual([]);
  });

  it('keep every description within the length Google shows', () => {
    const descriptions = all.filter(([path]) => /(metaDescription|Desc)$/.test(path));
    expect(descriptions.length).toBeGreaterThan(3);
    for (const [path, text] of descriptions) expect([...text].length, path).toBeLessThanOrEqual(160);
  });

  it('call the digital check by one name', () => {
    const named = all.filter(([, text]) => /Dijital Check/.test(text));
    expect(named.length).toBeGreaterThan(0);
    for (const [path, text] of named) expect(text, path).not.toMatch(/Dijital Check(?!-up)/);
  });
});

describe('Turkish texts built from values', () => {
  it('fill the check console lines with the values they are given', () => {
    expect(checkTr.frame.status.step(2, 5, 'okuma')).toBe('Adım 2 / 5: okuma');
    expect(checkTr.stage.log.read('ornek.com.tr')).toBe('ornek.com.tr okunuyor');
    expect(checkTr.stage.log.values({ mobile: 41, desktop: 78, google: 3 })).toBe('telefon 41, bilgisayar 78, Google 3');
  });
});

describe('Turkish sub pages', () => {
  it('keep their descriptions within the length Google shows', () => {
    const pages = { softwarePageTr, solutionOfficeTr, solutionEnquiryTr, solutionKnowledgeTr, digitalCheckTr, referencesPageTr };
    for (const [name, page] of Object.entries(pages)) expect([...page.metaDescription].length, name).toBeLessThanOrEqual(160);
  });
});
