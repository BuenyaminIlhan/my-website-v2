/**
 * The fixed scores of the example run. This release measures nothing: the stage
 * and the result of the check console both show these values, so they live in one
 * place. Labels and verdicts per score come from the text files.
 */
export const CHECK_EXAMPLE_SCORES = [
  { id: 'mobile', value: 54 },
  { id: 'desktop', value: 91 },
  { id: 'google', value: 77 },
] as const;

export type CheckScoreId = (typeof CHECK_EXAMPLE_SCORES)[number]['id'];
