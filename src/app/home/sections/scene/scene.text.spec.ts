import { describe, it, expect } from 'vitest';
import { sceneDe } from '../../../i18n/sections/scene.de';
import { sceneTr } from '../../../i18n/sections/scene.tr';
import { SCENE_ICONS, SCENE_TRADES, SceneText } from '../../../i18n/sections/scene.types';

describe.each([['de', sceneDe], ['tr', sceneTr]] as const)('scene texts in %s', (_lang, text: SceneText) => {
  it('has five step texts and no empty text anywhere', () => {
    expect(text.steps).toHaveLength(5);
    const empty: string[] = [];
    const walk = (value: unknown, path: string): void => {
      if (typeof value === 'string') { if (value.trim() === '') empty.push(path); }
      else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
    };
    walk(text, 'text');
    expect(empty).toEqual([]);
  });

  it('gives each of the three trades seven sources, three that belong together and one line to check', () => {
    expect(Object.keys(text.trades).sort()).toEqual([...SCENE_TRADES].sort());
    for (const trade of SCENE_TRADES) {
      const t = text.trades[trade];
      expect(t.sources, trade).toHaveLength(SCENE_ICONS.length);
      expect(new Set(t.found).size, trade).toBe(3);
      for (const index of t.found) expect(index, trade).toBeGreaterThanOrEqual(0);
      for (const index of t.found) expect(index, trade).toBeLessThan(7);
      expect(t.card.fields.length, trade).toBeGreaterThanOrEqual(4);
      expect(t.card.check.value.trim(), trade).not.toBe('');
    }
  });
});
