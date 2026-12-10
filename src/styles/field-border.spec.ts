import { describe, it, expect } from 'vitest';
import { compiledCss } from '../testing/compiled-css';

/* WCAG 1.4.11: the boundary of an input needs 3:1 against what lies around it.
   The values are read from the token file, so the spec cannot drift from it. */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): { readFileSync(path: string, encoding: 'utf8'): string };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const tokens = node.getBuiltinModule('node:fs').readFileSync(`${node.cwd()}/src/styles/_next-tokens.scss`, 'utf8');

const hex = (name: string): string => {
  const match = new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})\\b`).exec(tokens);
  if (!match) throw new Error(`token ${name} not found as a plain hex value`);
  return match[1];
};

/** Relative luminance as WCAG 2 defines it. */
const luminance = (color: string): number => {
  const [r, g, b] = [1, 3, 5].map(i => {
    const channel = parseInt(color.slice(i, i + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

describe('border of text fields', () => {
  it.each(['--sx-bg', '--sx-surface', '--sx-surface-2'])('reaches 3:1 against %s', ground => {
    expect(contrast(hex('--sx-line-field'), hex(ground))).toBeGreaterThanOrEqual(3);
  });

  it('is calmer than the text colour: the resting line stays a grey', () => {
    expect(contrast(hex('--sx-line-field'), hex('--sx-text'))).toBeGreaterThan(3);
  });

  it('is what the enquiry form and the check console draw their field border with', () => {
    const wizard = compiledCss('src/app/contact-wizard/contact-wizard.scss');
    expect(wizard).toMatch(/input,[^{]*textarea\{[^}]*border:1px solid var\(--sx-line-field\)/);
    const check = compiledCss('src/app/site-check/site-check.scss');
    expect(check).toMatch(/\.check__field\{[^}]*border:1px solid var\(--sx-line-field\)/);
    expect(check).toMatch(/\.check__field:focus-within\{border-color:var\(--sx-amber\)[;}]/);
    expect(check).toMatch(/\.check__field\.is-invalid\{border-color:var\(--sx-amber-hi\)\}/);
  });
});
