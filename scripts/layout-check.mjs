/**
 * Layout guard: measures the real rendered page at the sizes where this
 * project has repeatedly broken, and fails loudly.
 *
 * jsdom models no layout and no font metrics, so the unit tests cannot see
 * a wrapped nav item, a third button row or a scroll hint below the fold;
 * every one of those shipped at least once. This script closes that gap.
 *
 *   npm run test:layout [-- http://localhost:4401]        against a served production build
 *   npm run test:layout -- --serve dist/my-website-v2/browser   serves the build itself
 *   npm run test:layout -- --self-test [--serve …]        proves the guard still fires
 *
 * Browser: Chrome through the DevTools protocol when found (CHROME_PATH to
 * override), otherwise, or with LAYOUT_BROWSER=firefox, Firefox through
 * geckodriver (GECKODRIVER_PATH, FIREFOX_PATH). The measuring itself is in
 * lib/layout-probe*.mjs, the rules in lib/layout-rules.mjs, the same for both.
 * Exits 1 on any violation, 2 when it could not measure.
 */
import { findChrome, startChrome } from './lib/browser-chrome.mjs';
import { findFirefox, startFirefox } from './lib/browser-firefox.mjs';
import { measureJump, measureMenu, measurePage, plantDefects, probe, readViewport } from './lib/layout-probe-page.mjs';
import { assertViewport, judge, judgeJump, unreported } from './lib/layout-rules.mjs';
import { assertMeasured, selectLayout } from './lib/layout-selection.mjs';
import { guardCleanup, installSignalHandlers } from './lib/run-cleanup.mjs';
import { serveStatic } from './lib/static-server.mjs';
import { blockPart, screensExpected } from './lib/layout-screens.mjs';
import { readFileSync } from 'node:fs';

/* Width × height, not width alone: the hero's fit depends on both, and a
   single height once made every assertion pass by accident. 1366×768 and
   1280×800 are the laptop sizes most visitors actually have. */
const VIEWPORTS = [
  [320, 720], [390, 844], [520, 900],
  /* 610 and 701 closed a hole between 520 and 900 that sat exactly on a
     component breakpoint. A grid with a min-content floor always binds at the
     LOWER bound of its mode, so the tightest width of a mode is the one worth
     sampling: 700 is where the new grids go from one column to several. */
  [610, 900], [699, 900], [701, 900],
  [639, 900], [640, 900],
  /* 899/900: the two-column sections start. 910 and 1001 are old witnesses
     kept as widths. */
  [899, 900], [900, 900], [910, 900],
  /* 999/1000: hero copy and check console go side by side, and the header
     switches between menu button and navigation. 1000 is the tightest width of
     the navigation row, so the German row is judged there. */
  [999, 900], [1000, 768], [1001, 900],
  /* 959/960: the example screens of a solution page put phone and window side by
     side. 1190: their window (container win) is first 700px wide and shows list and
     open enquiry side by side, its tightest width. */
  [959, 900], [960, 900], [1190, 900],
  /* 1099/1100: with the intake demo on, copy and demo go side by side here. */
  [1099, 900], [1100, 900],
  [1181, 900], [1245, 900], [1291, 900],
  [1280, 800], [1366, 768], [1440, 900], [1536, 864], [1920, 1080],
  /* Beyond every content cap: without one the measure just kept growing,
     which no narrower viewport could ever reveal. */
  [2560, 1440],
];

/* The picture frames of one project on the references page. */
const DEVICES = { project: '.rf-project', box: '.rf-devices', device: '.rf-device' };

/* Both locales: labels differ in width between German and English, so a
   breakpoint validated only in German proves nothing. One route per
   page type (the legal pages, the blog and the service pages all carry the
   sx-* building blocks now, so one route per type stands for its siblings): measuring
   only the home page is how a privacy policy collapsed to one word per line at
   2300px while the guard reported 39 green combinations. Siblings of each type
   share the same CSS. The long service page has a price table and folding
   questions the short ones do not have. */
const ROUTES = [
  { path: '/', home: true },
  { path: '/en', home: true },
  { path: '/privacy-policy' },
  { path: '/sorglos-paket' },
  { path: '/blog' },
  /* A blog article: its cost table stacks below 700px and must never widen the page. */
  { path: '/blog/was-kostet-eine-website-fuer-handwerker' },
  { path: '/website-fuer-handwerker' },
  /* The sub-pages in the new look. German only: its words are the longer ones,
     and every extra route adds about four minutes to a full run. */
  { path: '/anfrage-assistent', screens: true },
  { path: '/buero-assistent', screens: true },
  { path: '/wissens-assistent', screens: true },
  { path: '/digital-check' },
  { path: '/software-und-apps' },
  /* The references page: below 640px one device per project, from there on the line-up. */
  { path: '/referenzen', devices: DEVICES },
];

/* Jumps to sections of the home page, at the sizes around the header's two
   layouts: a click on a header link, and a load with the fragment in the URL
   (links from other pages and from outside land that way). */
const JUMP_SIZES = [[320, 720], [390, 844], [900, 900], [999, 900], [1000, 768], [1366, 768], [2560, 1440]];
const JUMPS = [{ id: 'weg', click: true }, { id: 'contact', click: false, edge: true }];

/* Parts of the new home page that must sit fully inside the page. Every
   selector must match, or the run reports the check as blind. */
const HOME_PARTS = [
  ['check console', '.hero__console', true],
  /* The hero shows either the check console or the intake demo
     (SITE_CONFIG.features.intakeDemo): each is required where the other is absent. */
  ['check console form', '.check__form', { unless: 'app-intake-demo' }],
  ['intake demo', 'app-intake-demo .intake', { unless: 'app-site-check' }],
  ['intake demo stage', 'app-intake-demo .stage', { unless: 'app-site-check' }],
  ['intake demo record', 'app-intake-demo .rec', { unless: 'app-site-check' }],
  ['intake demo trade', 'app-intake-demo .trade', { unless: 'app-site-check' }],
  ['intake demo flow', 'app-intake-demo .flow', { unless: 'app-site-check' }],
  ['references', '.refs__list', true],
  ['desk switch', '#ablauf .sw', true],
  ['desk', '#ablauf .desk', true],
  ['solution card', '#loesungen .card', true],
  ['voice note', '#loesungen .voice', true],
  ['slider', '.inst input[type="range"]', true],
  ['savings result', '.inst .res', true],
  ['first step', '#weg .step', true],
  ['safety point', '.safe__list > li', true],
  ['software card', '.soft__card', true],
  ['question', '#faq .fq', true],
  ['enquiry form', '#contact .wizard', true],
  ['enquiry type card', '#contact .type-card', true],
  /* Shown from 900px only; the rule skips it where it is not rendered. */
  ['dial', '#kontakt .dial', true],
];
const EVERY_PAGE_PARTS = [
  ['footer column', '.ftr-in > *', true],
  ['WhatsApp button', '.wa-fab', false],
  /* Rendered on every page while SITE_CONFIG.features.helpPanel is on; switching that off needs `false` here. */
  ['help button', '.hp-fab', true],
];

/* The block "So sieht das bei Ihnen aus" of a solution page (features.solutionScreens).
   Its parts are required wherever the block is rendered and skipped where it is not,
   so the check does not fail while the switch is off. Once the block is expected
   (the switch is on, or LAYOUT_SCREENS=1 for a build made with it on), the block
   itself is required as well: see lib/layout-screens.mjs. */
const SCREENS_EXPECTED = screensExpected(readFileSync(new URL('../src/app/config/site.config.ts', import.meta.url), 'utf8'), process.env);
const SCREENS_PARTS = [
  ['example phone', '#beispiel app-phone-frame .phone', { when: '#beispiel' }],
  ['example window', '#beispiel app-window-frame .win', { when: '#beispiel' }],
  ['example window title bar', '#beispiel .bar', { when: '#beispiel' }],
  ['example caption', '#beispiel .caps > li', { when: '#beispiel' }],
  ['example chip row', '#beispiel .chips', { when: 'app-enquiry-screens' }],
  ['example list item head', '#beispiel .item__top', { when: 'app-enquiry-screens' }],
  ['example button row', '#beispiel .acts', { when: 'app-enquiry-screens' }],
  ['example voice note', '#beispiel app-office-memo .voice', { when: 'app-office-screens' }],
  ['example quote', '#beispiel app-office-offer .doc', { when: 'app-office-screens' }],
  ['example quote row', '#beispiel app-office-offer .tr', { when: 'app-office-screens' }],
  ['example delivery note', '#beispiel app-office-slip .note', { when: 'app-office-screens' }],
  ['example booking sheet', '#beispiel app-office-phone .sheet', { when: 'app-office-screens' }],
  ['example player', '#beispiel .player', { when: 'app-office-screens' }],
  ['example quote sum', '#beispiel .sum > p', { when: 'app-office-screens' }],
  ['example signature line', '#beispiel .note__sig', { when: 'app-office-screens' }],
  ['example contents column', '#beispiel app-knowledge-contents', { when: 'app-knowledge-screens' }],
  ['example document page', '#beispiel app-knowledge-page .sheet', { when: 'app-knowledge-screens' }],
  ['example table row', '#beispiel .table .tr', { when: 'app-knowledge-screens' }],
  ['example source line', '#beispiel .src', { when: 'app-knowledge-screens' }],
  ['example cite line', '#beispiel .cite', { when: 'app-knowledge-screens' }],
  ['example viewer', '#beispiel .viewer', { when: 'app-knowledge-screens' }],
];

/* Rows that must keep one line: chip rows, title bars, button rows, the player, the
   sums and the cite line of the example screens. */
const ROWS = ['#beispiel .chips', '#beispiel .bar', '#beispiel .acts', '#beispiel .item__top',
  '#beispiel .player', '#beispiel .sum > p', '#beispiel .note__sig', '#beispiel .cite'];

/* Containers whose children must stay inside their content box. */
const CONTAINERS = [
  '.hero__grid', '.hero__cta', '.refs__in', '.refs__list', '#ablauf .top', '.cards', '.voice',
  '.calc', '.inst', '.res', '.steps', '.safe', '.safe__list', '.soft', '.about', '.faq',
  '.contact', '.contact__cta', '.check__field', '.type-grid', '.wizard-progress', '.ftr-in',
  'app-intake-demo .trades', 'app-intake-demo .flows', 'app-intake-demo .rail', 'app-intake-demo .scene',
  'app-intake-demo .rec__grid', 'app-intake-demo app-intake-paper', 'app-intake-demo app-intake-chat',
  'app-intake-demo app-intake-voice', 'app-intake-demo app-intake-record', 'app-intake-demo .voice__player',
  '#beispiel .show', '#beispiel .caps', '#beispiel .chips', '#beispiel .bar', '#beispiel .acts', '#beispiel .desk',
  '#beispiel app-enquiry-list', '#beispiel app-enquiry-case', '#beispiel .screen', '#beispiel .log',
  '#beispiel app-office-memo', '#beispiel app-office-offer', '#beispiel .doc', '#beispiel .voice', '#beispiel .foot',
  '#beispiel .viewer', '#beispiel app-knowledge-contents', '#beispiel app-knowledge-page', '#beispiel .sheet',
  '#beispiel .table', '#beispiel .tr', '#beispiel .entries',
];

/* Buttons, chips and switches whose words must stay inside the pill. */
const LABELS = 'button, .sx-btn, .lang-opt, .nl, .chip, .type-card, .check__badge, .card__label, [class*="__chip"], ' +
  'app-intake-demo .rail li, app-intake-demo .rec__app, app-intake-demo .rec__badge, app-intake-demo .go__btn, ' +
  '#beispiel .fake, #beispiel .file, #beispiel .attach, #beispiel .bar__title, #beispiel .bar__time, #beispiel .caps__num, ' +
  '#beispiel .flag, #beispiel .book';

/* Deliberately empty. An allowlist here was used once to ship a real,
   visible defect as green (the clipped contact headline at 320 px), so
   anything that lands in `failures` fails the run. */
const KNOWN = [];

/* Hydration, fonts and the entrance animations settle in this time. */
const SETTLE_MS = 2800;
const sleep = ms => new Promise(r => setTimeout(r, ms));

function parseArgs(argv) {
  const serveAt = argv.indexOf('--serve');
  const serve = serveAt >= 0 ? argv[serveAt + 1] : null;
  if (serveAt >= 0 && !serve) throw new Error('--serve needs the build folder, e.g. dist/my-website-v2/browser');
  const url = argv.find((a, i) => !a.startsWith('--') && (serveAt < 0 || i !== serveAt + 1));
  return { selfTest: argv.includes('--self-test'), serve, url };
}

async function launchBrowser(env = process.env) {
  const wanted = (env.LAYOUT_BROWSER ?? '').toLowerCase();
  if (wanted && wanted !== 'chrome' && wanted !== 'firefox') throw new Error(`LAYOUT_BROWSER=${wanted}: use chrome or firefox`);
  const chrome = wanted === 'firefox' ? undefined : findChrome(env);
  if (chrome) return startChrome(chrome);
  if (wanted === 'chrome') throw new Error('No Chrome found. Set CHROME_PATH.');
  const firefox = findFirefox(env);
  if (firefox) return startFirefox(firefox, env);
  throw new Error('No browser found. Set CHROME_PATH for Chrome, or GECKODRIVER_PATH and FIREFOX_PATH for Firefox.');
}

/* One route at one size: load, check the size, measure, judge. */
async function measureOne(browser, base, route, [width, height], selfTest) {
  const at = `${route.path} ${width}×${height}`;
  await browser.setViewport(width, height);
  await browser.open(`${base}${route.path}?layout=${Date.now()}`);
  await sleep(SETTLE_MS);
  assertViewport(await browser.evaluate(probe(readViewport)), width, height);
  if (selfTest) await browser.evaluate(probe(plantDefects));

  const opts = {
    home: !!route.home,
    containers: CONTAINERS,
    parts: [
      ...(route.home ? HOME_PARTS : []),
      ...(route.screens ? [blockPart(route.path, SCREENS_EXPECTED), ...SCREENS_PARTS] : []),
      ...EVERY_PAGE_PARTS,
    ],
    labels: LABELS,
    rows: ROWS,
    devices: route.devices ?? null,
  };
  let m, menu;
  try {
    m = await browser.evaluate(probe(measurePage, opts));
    menu = await browser.evaluate(probe(measureMenu));
  } catch (error) {
    return { at, failures: [`${at}: probe failed: ${error.message.split('\n')[0]}`], line: `${at}  PROBE FAILED` };
  }
  const failures = judge(m, menu, { at, width, home: !!route.home });
  const line = `${route.path.padEnd(25)} ${String(width).padStart(4)}×${String(height).padEnd(4)}` +
    `  ${browser.framed ? 'frame ' : 'window'}  ${m.header.phone ? 'phone' : 'wide '}` +
    `  hero=${!m.hero ? '-    ' : m.hero.sideBySide ? 'side ' : 'stack'}` +
    `  menu=${!menu ? '-' : menuState(menu)}  ${failures.length ? `${failures.length} VIOLATION(S)` : 'ok'}`;
  return { at, failures, line };
}

/* One jump at one size. A click needs a freshly loaded page; a fragment jump
   loads the page with the fragment in its URL. */
async function measureJumpAt(browser, base, route, [width, height], jump) {
  const at = `${route.path} ${width}×${height}`;
  await browser.setViewport(width, height);
  const hash = jump.click ? '' : `#${jump.id}`;
  await browser.open(`${base}${route.path}?layout=${Date.now()}${hash}`);
  await sleep(SETTLE_MS);
  assertViewport(await browser.evaluate(probe(readViewport)), width, height);
  try {
    const j = await browser.evaluate(probe(measureJump, jump));
    const failures = judgeJump(j, at, jump.edge);
    const how = jump.click ? 'click' : 'url  ';
    const line = `${(route.path + '#' + jump.id).padEnd(25)} ${String(width).padStart(4)}×${String(height).padEnd(4)}` +
      `  ${how}  target=${j.top ?? '-'} text=${j.text?.top ?? '-'} header=${j.header ?? '-'}` +
      `  ${failures.length ? `${failures.length} VIOLATION(S)` : 'ok'}`;
    return { at: `${at} #${jump.id}`, failures, line };
  } catch (error) {
    return { at: `${at} #${jump.id}`, failures: [`${at}: jump probe failed: ${error.message.split('\n')[0]}`], line: `${at}  JUMP PROBE FAILED` };
  }
}

const menuState = menu => (menu.open && menu.closed && !menu.clipped.length && menu.sideways <= 0 ? 'ok' : 'BROKEN');

/* A full run takes long (about 25 minutes with Firefox). While working on one spot,
   LAYOUT_WIDTHS=900,1000 and LAYOUT_ROUTES=/,/en narrow it (lib/layout-selection.mjs;
   an entry that matches nothing stops the run with exit 2). Such a run says so at
   the end: it is a look at one spot, never the check itself. */
async function run(browser, base, { selfTest }, selection) {
  const routes = selfTest ? [ROUTES[0]] : selection.routes;
  const viewports = selfTest ? [[390, 844], [1366, 768]] : selection.viewports;
  const bySize = {};
  for (const route of routes) {
    for (const size of viewports) {
      const { at, failures, line } = await measureOne(browser, base, route, size, selfTest);
      console.log(line);
      bySize[at] = failures;
    }
  }
  if (selfTest) return bySize;
  for (const route of routes.filter(r => r.home)) {
    for (const size of selection.jumpSizes) {
      for (const jump of JUMPS) {
        const { at, failures, line } = await measureJumpAt(browser, base, route, size, jump);
        console.log(line);
        bySize[at] = failures;
      }
    }
  }
  assertMeasured(bySize);
  return bySize;
}

function reportSelfTest(bySize) {
  const all = Object.values(bySize).flat();
  console.log(`\nThe guard reported ${all.length} violation(s) with the planted defects:`);
  for (const f of all) console.log(`  - ${f}`);
  const missed = unreported(bySize, ['layout-self-test', 'hero__console']);
  if (missed.length) {
    console.error(`\nSELF-TEST FAILED: the guard did not report ${missed.join('; ')}`);
    process.exitCode = 1;
  } else {
    console.log('\nSelf-test passed: both planted defects were reported at every size.');
  }
}

function reportRun(failures) {
  const known = failures.filter(f => KNOWN.some(k => f.includes(k.match)));
  const fresh = failures.filter(f => !known.includes(f));
  if (known.length) {
    console.log(`\n${known.length} known, still-open issue(s):`);
    for (const f of known) console.log(`  ~ ${f}`);
    for (const k of KNOWN) console.log(`    ${k.why}`);
  }
  if (fresh.length) {
    console.error(`\n${fresh.length} NEW layout violation(s):`);
    for (const f of fresh) console.error(`  - ${f}`);
    process.exitCode = 1;
  } else {
    console.log('\nNo new layout violations.');
  }
}

let server, browser, bySize;
/* Ctrl+C or SIGTERM: browser, driver, server and scratch folders go, then 130 / 143. */
installSignalHandlers(guardCleanup);
try {
  const args = parseArgs(process.argv.slice(2));
  const selection = selectLayout(process.env, { routes: ROUTES, viewports: VIEWPORTS, jumpSizes: JUMP_SIZES });
  if (!args.selfTest && selection.problems.length) throw new Error(selection.problems.join('; '));
  server = args.serve ? await serveStatic(args.serve) : null;
  if (server) guardCleanup.add(() => server.close());
  const base = args.url ?? server?.url ?? 'http://localhost:4401';
  browser = await launchBrowser();
  console.log(`Layout guard: ${browser.name} against ${base}${args.selfTest ? ' (self-test)' : ''}`);
  bySize = await run(browser, base, args, selection);
  if (args.selfTest) reportSelfTest(bySize);
  else reportRun(Object.values(bySize).flat());
  if (!args.selfTest && selection.partial) console.log('\nPARTIAL RUN (LAYOUT_WIDTHS or LAYOUT_ROUTES is set): this does not replace the full run.');
} catch (error) {
  console.error(`Layout guard could not run: ${error.message}`);
  process.exitCode = 2;
} finally {
  await browser?.close().catch(() => {});
  await guardCleanup.run();
}
