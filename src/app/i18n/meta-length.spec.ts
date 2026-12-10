import { describe, expect, it } from 'vitest';
import { de } from './de';
import { en } from './en';

/** Google cuts a description in the result list at about this many characters. */
const MAX_DESCRIPTION = 160;

interface Found {
  readonly path: string;
  readonly text: string;
}

/** A page description: `metaDescription` anywhere, or a `…Desc` entry of the `meta` block. */
function isDescription(key: string, parent: string): boolean {
  return key === 'metaDescription' || (parent === 'meta' && key.endsWith('Desc'));
}

function collectDescriptions(node: unknown, path: string, parent: string, found: Found[]): void {
  if (node === null || typeof node !== 'object') return;
  for (const [key, value] of Object.entries(node)) {
    const here = `${path}.${key}`;
    if (typeof value === 'string' && isDescription(key, parent)) found.push({ path: here, text: value });
    else collectDescriptions(value, here, key, found);
  }
}

function descriptionsOf(name: string, texts: unknown): Found[] {
  const found: Found[] = [];
  collectDescriptions(texts, name, '', found);
  return found;
}

describe('page descriptions for search results', () => {
  for (const [name, texts] of [['de', de], ['en', en]] as const) {
    it(`finds the descriptions of the ${name} pages`, () => {
      // Guards the walker itself: an empty list would make the length check pass for nothing.
      expect(descriptionsOf(name, texts).length).toBeGreaterThanOrEqual(8);
    });

    it(`keeps every ${name} description within ${MAX_DESCRIPTION} characters`, () => {
      const tooLong = descriptionsOf(name, texts)
        .filter(entry => entry.text.length > MAX_DESCRIPTION)
        .map(entry => `${entry.path} (${entry.text.length})`);
      expect(tooLong).toEqual([]);
    });
  }

  it('calls the guide by the name its page carries', () => {
    expect(de.meta.blogTitle.startsWith('Ratgeber: ')).toBe(true);
    expect(en.meta.blogTitle.startsWith('Guide: ')).toBe(true);
  });

  it('writes enquiries the British way in the English descriptions', () => {
    const american = descriptionsOf('en', en).filter(entry => /inquir/i.test(entry.text)).map(entry => entry.path);
    expect(american).toEqual([]);
  });
});
