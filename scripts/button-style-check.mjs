/**
 * Button style guard: proves that a change to the shared button CSS changed
 * only what it was meant to change.
 *
 * Unlike the other guards in here this one is not an invariant check — there is
 * no "correct" padding it could assert. It compares TWO BUILDS: sweep the one
 * you started from, sweep the one you produced, diff the numbers. Anything that
 * moved shows up with route, state and property, and a summary by element says
 * which buttons on which pages it touched. The site is dark only, so there is
 * one palette and no theme to switch.
 *
 *   # build the baseline somewhere else, e.g. from a worktree on main
 *   node scripts/button-style-check.mjs sweep <distBrowserDir> before.json
 *   node scripts/button-style-check.mjs sweep dist/my-website-v2/browser after.json
 *   node scripts/button-style-check.mjs diff before.json after.json
 *
 * Browser: Chrome through the DevTools protocol when found (CHROME_PATH to
 * override), otherwise, or with BUTTON_BROWSER=firefox, Firefox through
 * geckodriver (GECKODRIVER_PATH, FIREFOX_PATH). Chrome forces :hover, Firefox
 * moves a real pointer onto each element (lib/button-sweepers.mjs). Both sides
 * of a diff must come from the same browser; diff refuses a mix. Serves the
 * build itself, so no separate preview server is needed. `diff` exits 1 on any
 * difference; both modes exit 2 when they could not measure or compare.
 *
 * Why it exists: the buttons were consolidated into one global base in
 * styles.scss, and reading the diff was NOT enough to see what that changed.
 * Two things hid from plain inspection and both are covered here:
 *
 *   1. `:hover`. A component rule only wins the properties it DECLARES. The
 *      wizard's small button declared no hover `transform`, so while it was
 *      also called `.btn-ghost` the global base handed it a 2px jump its own
 *      `transition` does not even list. A sweep of resting state alone reports
 *      "identical" and is wrong. Hover is really applied, not inferred from the
 *      stylesheets, and `::before` is read too: the new building blocks paint
 *      their hover there.
 *   2. States no prerendered route shows. The wizard's old success screen only
 *      existed after a successful submit. Stand-ins (lib/button-page.mjs) are
 *      injected into the real component subtree carrying its real `_ngcontent`
 *      attribute, which is what decides whether component rules apply at all.
 *      If that injection never succeeds on any route, the run FAILS rather than
 *      quietly skipping it.
 *
 * Every measurement waits: the buttons carry transitions, so measuring straight
 * after a page load or a hover reads the running animation. That produced a
 * full set of phantom differences once.
 * What is measured and how two sweeps compare lives in lib/button-rules.mjs,
 * tested by button-rules.test.mjs.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { INJECT } from './lib/button-page.mjs';
import {
  META_KEY, SELECTOR, compareSweeps, formatComparison, markupProblem, neverReported, rowKey,
} from './lib/button-rules.mjs';
import { startSweeper } from './lib/button-sweepers.mjs';
import { serveStatic } from './lib/static-server.mjs';

/* Long enough for every transition on a button to have finished after the
   stand-ins went in. */
const AFTER_INJECT_MS = 1400;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function usage() {
  console.error('Usage:');
  console.error('  node scripts/button-style-check.mjs sweep <distBrowserDir> <out.json>');
  console.error('  node scripts/button-style-check.mjs diff <before.json> <after.json>');
  process.exit(2);
}

/** Every script, page and stylesheet of the build as one text. */
function buildText(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return [buildText(full)];
    return /[.](?:js|html|css)$/.test(entry.name) ? [readFileSync(full, 'utf8')] : [];
  }).join('\n');
}

/* One route: load, inject the stand-ins, read every element at rest, then
   hovered one by one. Returns whether the stand-ins went in and which hovers
   the pointer could not reach. */
async function sweepRoute(sweeper, url, route, result) {
  await sweeper.open(url);
  const injected = (await sweeper.evaluate(INJECT)) === 'ok';
  await sleep(AFTER_INJECT_MS);

  const elements = await sweeper.elements(SELECTOR);
  const missed = [];
  for (const hover of [false, true]) {
    for (let index = 0; index < elements.length; index++) {
      const el = elements[index];
      const { element, before, reached } = await sweeper.measure(el.handle, hover);
      const at = { route, hover, index, ...el };
      result[rowKey(at)] = reached ? element : { ...element, 'hover-reached': 'no' };
      result[rowKey(at, '::before')] = before;
      if (!reached) missed.push(rowKey(at));
      if (hover) await sweeper.release(el.handle);
    }
  }
  return { injected, missed };
}

/* Refuses to write a result that measured air: a listed property no node
   reported, or stand-ins that never went in. */
function holes(result, injected) {
  const problems = [];
  const never = neverReported(result);
  if (never.length) {
    problems.push('these properties were never returned for any node: ' + never.join(', '),
      'A listed property the browser does not report is a silent hole — fix the name or drop it.');
  }
  if (!injected) {
    problems.push('the stand-ins were never injected on any route.',
      'The wizard markup changed, and the states only they show are unmeasured.');
  }
  return problems;
}

async function sweep(dist, out) {
  const routesFile = path.join(dist, '..', 'prerendered-routes.json');
  if (!existsSync(routesFile)) {
    console.error(`No prerendered-routes.json next to ${dist} — is this a production build?`);
    return 2;
  }
  const problem = markupProblem(buildText(dist));
  if (problem) {
    console.error('FAIL: ' + problem);
    return 1;
  }

  let server;
  let sweeper;
  try {
    server = await serveStatic(dist);
    sweeper = await startSweeper();
  } catch (error) {
    console.error(error.message);
    await server?.close();
    return 2;
  }

  const routes = Object.keys(JSON.parse(await readFile(routesFile, 'utf8')).routes);
  const result = { [META_KEY]: { browser: sweeper.name } };
  const missed = [];
  let injected = 0;
  try {
    for (const route of routes) {
      const done = await sweepRoute(sweeper, `${server.url}${route}`, route, result);
      if (done.injected) injected++;
      missed.push(...done.missed);
    }
  } finally {
    await sweeper.close();
    await server.close();
  }

  const problems = holes(result, injected);
  if (problems.length) {
    for (const line of problems) console.error('FAIL: ' + line);
    return 1;
  }

  await writeFile(out, JSON.stringify(result, null, 1));
  console.log(`${sweeper.name}: swept ${routes.length} routes, ${Object.keys(result).length - 1} measurements`);
  console.log(`Stand-ins injected on ${injected} route(s)`);
  if (missed.length) {
    console.log(`The pointer could not reach ${missed.length} element(s); their hover rows say hover-reached: no:`);
    for (const key of missed.slice(0, 10)) console.log('  ' + key);
    if (missed.length > 10) console.log(`  ... and ${missed.length - 10} more`);
  }
  console.log(`Written to ${out}`);
  return 0;
}

async function diff(beforeFile, afterFile) {
  const before = JSON.parse(await readFile(beforeFile, 'utf8'));
  const after = JSON.parse(await readFile(afterFile, 'utf8'));
  const { lines, code } = formatComparison(compareSweeps(before, after), beforeFile, afterFile);
  console.log(lines.join('\n'));
  return code;
}

/* Dispatch last: the helpers above are `const`, so calling into them from the
   top of the file would hit the temporal dead zone. */
const [mode, fileA, fileB] = process.argv.slice(2);

if (mode === 'sweep') {
  if (!fileA || !fileB) usage();
  process.exit(await sweep(fileA, fileB));
} else if (mode === 'diff') {
  if (!fileA || !fileB) usage();
  process.exit(await diff(fileA, fileB));
} else {
  usage();
}
