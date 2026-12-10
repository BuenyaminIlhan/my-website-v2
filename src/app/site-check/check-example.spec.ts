import { CHECK_EXAMPLE_SCORES } from './check-example';

describe('CHECK_EXAMPLE_SCORES', () => {
  it('holds the three scores of the example in the order they are shown', () => {
    expect(CHECK_EXAMPLE_SCORES.map(score => score.id)).toEqual(['mobile', 'desktop', 'google']);
  });

  it('keeps every score a whole number from 0 to 100', () => {
    for (const { value } of CHECK_EXAMPLE_SCORES) {
      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(100);
    }
  });
});
