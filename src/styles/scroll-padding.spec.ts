import { describe, it, expect } from 'vitest';
import { compiledCss, splitMedia } from '../testing/compiled-css';

/*
 * The fixed header covers the top of the window, and on phones the floating
 * WhatsApp button covers the bottom left. A scroll padding on <html> keeps both
 * bands clear whenever the browser scrolls something into view: an element that
 * gets the focus by Tab or Shift+Tab, and the target of a fragment. Read from the
 * compiled CSS; the measuring in a real browser is scripts/layout-check.mjs.
 */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    readFileSync(path: string, encoding: 'utf8'): string;
    readdirSync(path: string, options: { recursive: true }): string[];
  };
}
const node = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = node.getBuiltinModule('node:fs');

const css = compiledCss('src/styles.scss');
/** The width at which the WhatsApp button turns into the round phone button (whatsapp-button.scss). */
const phone = splitMedia(css, 'max-width: 600px');

/** Declarations of every `html{…}` rule in `source`. */
const htmlRules = (source: string): string =>
  [...source.matchAll(/(?:^|[}\s])html\{([^{}]*)\}/g)].map(m => m[1]).join(';');

describe('scroll padding of the page', () => {
  it('keeps the band under the fixed header clear: its height and 8px of air', () => {
    expect(htmlRules(phone.outside)).toContain('scroll-padding-top:calc(var(--sx-hdr) + 8px)');
  });

  it('keeps the WhatsApp button clear on phones: 20px from the edge, 54px tall, 16px of air', () => {
    expect(htmlRules(phone.inside)).toContain('scroll-padding-bottom:90px');
    expect(htmlRules(phone.outside)).not.toContain('scroll-padding-bottom');
  });

  it('is the one place for the header clearance: no stylesheet adds a scroll margin on top of it', () => {
    const sheets = fs
      .readdirSync(`${node.cwd()}/src`, { recursive: true })
      .filter(file => file.endsWith('.scss'))
      .filter(file => fs.readFileSync(`${node.cwd()}/src/${file}`, 'utf8').includes('scroll-margin'));
    expect(sheets).toEqual([]);
  });
});
