import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { assertViewport, judge, judgeJump, unreported } from './lib/layout-rules.mjs';
import { measureParts } from './lib/layout-probe.mjs';
import { fileFor } from './lib/static-server.mjs';
import { SCREENS_BLOCKS, blockPart, screensExpected } from './lib/layout-screens.mjs';
import { readFeature } from './site-config-reader.mjs';

/* A page with nothing wrong: header in one row, content below it. */
function cleanPage(overrides = {}) {
  return {
    sweep: { sideways: 0, box: [], text: [] },
    columns: { count: 4, widest: { px: 1200, who: 'div.sx-wrap' }, narrowest: { share: 0.9, px: 1200, who: 'section' }, gutter: { px: 72, who: 'div.sx-wrap' } },
    containers: null,
    parts: { outside: [], missing: [] },
    labels: [],
    rows: [],
    header: {
      missing: [], phone: true, bottom: 76, content: { who: 'p.sx-eyebrow', top: 130 },
      items: [
        { who: 'a.wm', left: 20, right: 110, top: 18, bottom: 62, lines: 1 },
        { who: 'div.lang', left: 180, right: 268, top: 18, bottom: 62, lines: 1 },
        { who: 'button.menu-btn', left: 276, right: 300, top: 18, bottom: 62, lines: 1 },
      ],
    },
    hero: { missing: [], sideBySide: false, titleTop: 200, consoleTop: 900, fold: 720 },
    desk: { missing: false, cut: [] },
    ...overrides,
  };
}
const ctx = { at: '/ 320×720', width: 320, home: true };

test('a clean page has no violations', () => {
  assert.deepEqual(judge(cleanPage(), null, ctx), []);
});

test('a content measure that found no column at all is a violation, not a pass', () => {
  const page = cleanPage({ columns: { count: 0, widest: { px: 0, who: null }, narrowest: null, gutter: null } });
  const out = judge(page, null, ctx);
  assert.equal(out.length, 1);
  assert.match(out[0], /found no content column/);
});

test('the viewport must be exactly the asked size', () => {
  assert.doesNotThrow(() => assertViewport({ width: 320, height: 720, clientWidth: 320 }, 320, 720));
  assert.throws(() => assertViewport({ width: 500, height: 720, clientWidth: 500 }, 320, 720), /asked for 320×720/);
  assert.throws(() => assertViewport({ width: 320, height: 720, clientWidth: 305 }, 320, 720), /clientWidth 305/);
});

test('sideways scrolling and every offender are reported', () => {
  const page = cleanPage({ sweep: { sideways: 48, box: [{ who: 'div.a (sticks out)', px: 82 }, { who: 'div.b (sticks out)', px: 48 }], text: [] } });
  const out = judge(page, null, ctx);
  assert.equal(out.length, 3);
  assert.match(out[0], /scrolls sideways by 48px/);
  assert.ok(out.some(f => f.includes('div.b')), 'a smaller offender is not hidden by a larger one');
});

test('overlapping phone header items are reported', () => {
  const page = cleanPage();
  page.header.items[1] = { ...page.header.items[1], left: 100 };
  assert.match(judge(page, null, ctx).join('\n'), /a\.wm and div\.lang overlap by 10px/);
});

test('a header item past the edge or on two lines is reported', () => {
  const page = cleanPage();
  page.header.items[2] = { ...page.header.items[2], right: 330, lines: 2 };
  const out = judge(page, null, ctx).join('\n');
  assert.match(out, /menu-btn leaves the page/);
  assert.match(out, /menu-btn wraps onto 2 lines/);
});

test('content under the fixed header is reported', () => {
  const page = cleanPage();
  page.header.content = { who: 'h1', top: 40 };
  assert.match(judge(page, null, ctx).join('\n'), /header \(bottom 76\) covers h1/);
});

test('home rules only run on the home page', () => {
  const page = cleanPage({ hero: { missing: ['.hero__grid'] }, desk: { missing: true, cut: [] } });
  assert.equal(judge(page, null, { ...ctx, home: false }).length, 0);
  assert.equal(judge(page, null, ctx).length, 2);
});

test('the intake demo is judged only where it is rendered', () => {
  assert.deepEqual(judge(cleanPage({ intake: null }), null, ctx), []);
  assert.deepEqual(judge(cleanPage({ intake: { missing: null, cut: 0, stage: 392 } }), null, ctx), []);
  assert.deepEqual(judge(cleanPage({ intake: { missing: null, cut: 1, stage: 392 } }), null, ctx), []);
});

test('an intake stage that cuts off its scene is reported', () => {
  const out = judge(cleanPage({ intake: { missing: null, cut: 24, stage: 392 } }), null, ctx);
  assert.equal(out.length, 1);
  assert.match(out[0], /intake demo stage \(392px\) cuts off its scene by 24px/);
});

test('an intake demo without its stage blinds the check and is reported', () => {
  const out = judge(cleanPage({ intake: { missing: '.stage', cut: 0 } }), null, ctx);
  assert.match(out.join('\n'), /intake demo: nothing matches \.stage, the check is blind/);
  assert.equal(judge(cleanPage({ intake: { missing: '.stage', cut: 0 } }), null, { ...ctx, home: false }).length, 0);
});

/* measureParts runs in the page; here a stand-in document holds the elements by selector. */
function partsOn(present, parts) {
  const el = sel => ({ sel });
  const saved = globalThis.document;
  globalThis.document = {
    querySelectorAll: sel => (present.includes(sel) ? [el(sel)] : []),
    querySelector: sel => (present.includes(sel) ? el(sel) : null),
  };
  const h = { edge: () => 390, shown: () => true, label: e => e.sel, rect: () => ({ left: 0, right: 300, top: 0, bottom: 10, width: 300, height: 10 }) };
  try { return measureParts(h, parts); } finally { globalThis.document = saved; }
}

test('a part required where its block is rendered is required there and nowhere else', () => {
  const parts = [['example phone', '#beispiel .phone', { when: '#beispiel' }]];
  /* Switch off: no block, nothing required, nothing reported. */
  assert.deepEqual(partsOn([], parts), { outside: [], missing: [] });
  /* Block rendered with its phone: measured and fine. */
  assert.deepEqual(partsOn(['#beispiel', '#beispiel .phone'], parts), { outside: [], missing: [] });
  /* Block rendered without its phone: the check would be blind, so it says so. */
  assert.deepEqual(partsOn(['#beispiel'], parts).missing, ['#beispiel .phone']);
});

test('the older forms of a required part still hold', () => {
  const parts = [['always', '.a', true], ['either', '.b', { unless: '.c' }], ['optional', '.d', false]];
  assert.deepEqual(partsOn([], parts).missing, ['.a', '.b']);
  assert.deepEqual(partsOn(['.a', '.c'], parts).missing, []);
});

test('a chip row or title bar that wraps, or a chip that breaks its words, is reported', () => {
  const rows = [
    { who: 'div.chips', split: true, broken: [], text: 'Website 3 Fotos vollständig' },
    { who: 'div.bar', split: false, broken: ['span.bar__title'], text: 'Anfragen · Haustechnik Muster' },
  ];
  const out = judge(cleanPage({ rows }), null, { ...ctx, home: false });
  assert.equal(out.length, 2);
  assert.match(out[0], /div\.chips "Website 3 Fotos vollständig" wraps onto a second row/);
  assert.match(out[1], /div\.bar "Anfragen · Haustechnik Muster": span\.bar__title breaks its words onto two lines/);
});

test('a page that measured no rows has no row violations', () => {
  const page = cleanPage();
  delete page.rows;
  assert.deepEqual(judge(page, null, ctx), []);
});

test('a broken phone menu is reported', () => {
  const menu = { open: true, closed: true, links: 5, clipped: ['Lösungen'], sideways: 0, panel: { left: 0, right: 330 }, edge: 320, belowFold: 12 };
  const out = judge(cleanPage(), menu, ctx).join('\n');
  assert.match(out, /open menu clips Lösungen/);
  assert.match(out, /open menu leaves the page/);
  assert.match(out, /runs 12px below the screen/);
});

test('the self-test verdict names every size that missed a marker', () => {
  const bySize = { a: ['x: layout-self-test sticks out', 'x: hero__console leaves'], b: ['y: hero__console leaves'] };
  assert.deepEqual(unreported(bySize, ['layout-self-test', 'hero__console']), ['b: layout-self-test']);
});

/* The references page: two projects with a laptop, a tablet and a phone each. */
function devicePage(visible, overrides = {}) {
  const project = who => ({ who, total: 3, visible, outside: [] });
  return cleanPage({
    devices: { missing: null, projects: [project('li.rf-project Zephir'), project('li.rf-project HausVio')], ...overrides },
  });
}
const narrow = { at: '/referenzen 390×844', width: 390, home: false };
const wide = { at: '/referenzen 1280×800', width: 1280, home: false };

test('one device per project below 640px and the whole line-up from there on is fine', () => {
  assert.deepEqual(judge(devicePage(1), null, narrow), []);
  assert.deepEqual(judge(devicePage(3), null, wide), []);
  assert.deepEqual(judge(devicePage(1), null, { ...narrow, width: 639 }), []);
  assert.deepEqual(judge(devicePage(3), null, { ...wide, width: 640 }), []);
});

test('the guard for the devices can fail: a built defect is reported at the edge of 640px', () => {
  /* The line-up on a phone: three devices where one is expected. */
  const crowded = judge(devicePage(3), null, narrow).join('\n');
  assert.match(crowded, /li\.rf-project Zephir shows 3 devices below 640px \(expected exactly 1\)/);
  assert.match(crowded, /li\.rf-project HausVio shows 3 devices below 640px/);
  /* No device at all is as wrong as too many. */
  assert.match(judge(devicePage(0), null, narrow).join(), /shows 0 devices below 640px/);
  /* 639 is still the phone layout, 640 already the wide one. */
  assert.match(judge(devicePage(3), null, { ...narrow, width: 639 }).join(), /below 640px/);
  assert.match(judge(devicePage(1), null, { ...wide, width: 640 }).join(), /shows 1 of its 3 devices from 640px on/);
});

test('a device that leaves the box of its line-up is reported, at any width', () => {
  const page = devicePage(3);
  page.devices.projects[1].outside = ['div.rf-device'];
  assert.match(judge(page, null, wide).join(), /HausVio: div\.rf-device sticks out of its line-up/);
  const phone = devicePage(1);
  phone.devices.projects[0].outside = ['div.rf-device'];
  assert.match(judge(phone, null, narrow).join(), /Zephir: div\.rf-device sticks out/);
});

test('a devices check that finds nothing is blind, and says so', () => {
  const page = devicePage(1, { missing: '.rf-project', projects: [] });
  assert.match(judge(page, null, narrow).join(), /nothing matches \.rf-project, the check is blind/);
});

test('pages without a devices check are not judged on devices', () => {
  assert.deepEqual(judge(cleanPage({ devices: null }), null, narrow), []);
});

test('a jump target under the header is reported', () => {
  const fine = { id: 'weg', settled: true, top: 60, header: 68, text: { who: 'p', top: 157 } };
  assert.deepEqual(judgeJump(fine, '/ 390×844'), [], 'a section counts by its words, its padding may sit under the header');
  assert.match(judgeJump({ ...fine, top: 0 }, '/ 390×844', true).join(), /starts at 0, under the header/);
  assert.match(judgeJump({ ...fine, text: { who: 'span.step-num', top: 20 } }, '/ 390×844').join(), /covers span\.step-num/);
  assert.match(judgeJump({ id: 'contact', missing: '#contact' }, '/ 390×844').join(), /blind/);
  assert.match(judgeJump({ ...fine, settled: false }, '/ 390×844').join(), /still scrolling/);
});

test('the static server maps routes to index.html and never leaves its root', () => {
  const root = mkdtempSync(join(tmpdir(), 'layout-serve-'));
  mkdirSync(join(root, 'en'));
  writeFileSync(join(root, 'index.html'), 'de');
  writeFileSync(join(root, 'en', 'index.html'), 'en');
  assert.equal(fileFor(root, '/?layout=1'), join(root, 'index.html'));
  assert.equal(fileFor(root, '/en'), join(root, 'en', 'index.html'));
  assert.equal(fileFor(root, '/missing'), null);
  assert.equal(fileFor(root, '/../../etc/passwd'), null);
  assert.equal(fileFor(root, '/%2e%2e/%2e%2e/etc/passwd'), null);
});

/* The example screens of the solution pages: when the guard insists on the block. */
const source = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('a release switch is read from the config as text: on, off, or not there', () => {
  const config = "  features: {\n    intakeDemo: false,\n    solutionScreens: true,\n  },";
  assert.equal(readFeature(config, 'solutionScreens'), true);
  assert.equal(readFeature(config, 'intakeDemo'), false);
  assert.equal(readFeature(config, 'screens'), undefined);
  assert.equal(readFeature(' *   solutionScreens - the block on the solution pages', 'solutionScreens'), undefined);
  assert.equal(typeof readFeature(source('src/app/config/site.config.ts'), 'solutionScreens'), 'boolean');
});

test('the example block is expected with the switch on, or when the run says the build has it', () => {
  const on = '    solutionScreens: true,';
  const off = '    solutionScreens: false,';
  assert.equal(screensExpected(on, {}), true);
  assert.equal(screensExpected(off, {}), false);
  assert.equal(screensExpected(off, { LAYOUT_SCREENS: '1' }), true);
  assert.equal(screensExpected(off, { LAYOUT_SCREENS: '0' }), false);
  assert.equal(screensExpected('', {}), false);
});

test('an expected block that is not rendered is reported, an unexpected one is not', () => {
  const page = { querySelector: () => null, querySelectorAll: () => [] };
  const h = { edge: () => 1280, shown: () => true, rect: () => ({}), label: () => '' };
  const measure = (parts) => {
    const before = globalThis.document;
    globalThis.document = page;
    try { return measureParts(h, parts).missing; } finally { globalThis.document = before; }
  };
  assert.deepEqual(blockPart('/buero-assistent', true), ['example block', '#beispiel app-office-screens', true]);
  assert.deepEqual(measure([blockPart('/buero-assistent', true)]), ['#beispiel app-office-screens']);
  assert.deepEqual(measure([blockPart('/buero-assistent', false)]), []);
  assert.deepEqual(measure([blockPart('/no-such-page', true)]), ['#beispiel app-no-block-listed']);
});

test('every block the guard asks for is a component, sits in the page and has its route', () => {
  const root = new URL('../src/app/solution-screens/', import.meta.url);
  const selectors = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.endsWith('-screens'))
    .map((dir) => source(`src/app/solution-screens/${dir.name}/${dir.name}.ts`).match(/selector: '([^']+)'/)?.[1]);
  assert.deepEqual(Object.values(SCREENS_BLOCKS).sort(), selectors.sort());
  const page = source('src/app/solution-page/solution-page.html');
  const guard = source('scripts/layout-check.mjs');
  for (const [path, tag] of Object.entries(SCREENS_BLOCKS)) {
    assert.ok(page.includes(`<${tag} />`), `${tag} is not in solution-page.html`);
    assert.ok(guard.includes(`{ path: '${path}', screens: true }`), `${path} is no route with screens in layout-check.mjs`);
  }
  assert.equal(guard.match(/screens: true/g).length, Object.keys(SCREENS_BLOCKS).length);
});
