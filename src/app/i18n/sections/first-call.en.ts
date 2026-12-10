import type { FirstStep } from './first-steps.en';

/**
 * The first step on every sub-page: the free first call. Title and the small line
 * under it are the same everywhere; what the step says is each page's own.
 */
export interface FirstCallText {
  title: string;
  sub: string;
}

export const firstCallEn: FirstCallText = {
  title: 'First, a conversation',
  sub: 'Thirty minutes, free of charge',
};

/** The free first call as step 01 of a page's way, with the page's own text. */
export function firstCallStep(text: FirstCallText, body: string): FirstStep {
  return { number: '01', title: text.title, sub: text.sub, body };
}

/** The steps that follow the first call, numbered on from 02. */
export function afterFirstCall<T extends FirstStep>(steps: readonly T[]): T[] {
  return steps.map((step, i) => ({ ...step, number: `0${i + 2}` }));
}
