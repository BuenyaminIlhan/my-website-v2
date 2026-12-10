import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { assertViewport, judge, judgeJump, unreported } from './lib/layout-rules.mjs';
import { fileFor } from './lib/static-server.mjs';

/* A page with nothing wrong: header in one row, content below it. */
function cleanPage(overrides = {}) {
  return {
    sweep: { sideways: 0, box: [], text: [] },
    columns: { widest: { px: 1200, who: 'div.sx-wrap' }, narrowest: { share: 0.9, px: 1200, who: 'section' }, gutter: { px: 72, who: 'div.sx-wrap' } },
    containers: null,
    parts: { outside: [], missing: [] },
    labels: [],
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
