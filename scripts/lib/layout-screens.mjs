/**
 * The example screens of the solution pages ("So sieht das bei Ihnen aus",
 * SITE_CONFIG.features.solutionScreens) for the layout guard: which block each route
 * shows, and when the guard insists on it.
 *
 * The parts of a block are required "where the block is rendered", so the guard does
 * not fail while the switch is off. That alone would let a renamed block or a block
 * that failed to render switch every one of its checks off without a word. This file
 * closes that: once the block is expected, its element is required outright.
 */
import { readFeature } from '../site-config-reader.mjs';

/** Route -> element of its block. layout-rules.test.mjs holds these against the components and the page. */
export const SCREENS_BLOCKS = {
  '/anfrage-assistent': 'app-enquiry-screens',
  '/buero-assistent': 'app-office-screens',
  '/wissens-assistent': 'app-knowledge-screens',
};

/**
 * Whether the measured build must show the blocks: the switch is on in site.config.ts,
 * or LAYOUT_SCREENS=1 says the build was made with the switch on (a look at the blocks
 * before the switch is flipped for good).
 *
 * @param {string} configSource content of src/app/config/site.config.ts
 * @param {Record<string, string | undefined>} env
 */
export function screensExpected(configSource, env) {
  return env.LAYOUT_SCREENS === '1' || readFeature(configSource, 'solutionScreens') === true;
}

/**
 * The part that turns a missing block into a failure: the block's element inside the
 * section, required whenever the block is expected. A route without an entry above
 * asks for an element that cannot exist, so it fails too instead of passing unmeasured.
 */
export function blockPart(path, expected) {
  return ['example block', `#beispiel ${SCREENS_BLOCKS[path] ?? 'app-no-block-listed'}`, expected];
}
