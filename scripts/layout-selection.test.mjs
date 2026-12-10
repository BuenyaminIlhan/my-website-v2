import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertMeasured, selectLayout } from './lib/layout-selection.mjs';

const ALL = {
  routes: [{ path: '/' }, { path: '/blog' }, { path: '/en', home: true }],
  viewports: [[320, 720], [900, 900], [1000, 768]],
  jumpSizes: [[320, 720], [1000, 768]],
};

test('without env everything is selected and the run is not partial', () => {
  const s = selectLayout({}, ALL);
  assert.equal(s.partial, false);
  assert.equal(s.routes.length, 3);
  assert.equal(s.viewports.length, 3);
  assert.deepEqual(s.problems, []);
});

test('known entries narrow the run', () => {
  const s = selectLayout({ LAYOUT_ROUTES: '/blog, /', LAYOUT_WIDTHS: '900,320' }, ALL);
  assert.equal(s.partial, true);
  assert.deepEqual(s.routes.map((r) => r.path), ['/', '/blog']);
  assert.deepEqual(s.viewports, [[320, 720], [900, 900]]);
  assert.deepEqual(s.jumpSizes, [[320, 720]]);
  assert.deepEqual(s.problems, []);
});

test('a route typo is reported by name', () => {
  const s = selectLayout({ LAYOUT_ROUTES: '/referenz' }, ALL);
  assert.ok(s.problems.some((p) => p.includes('"/referenz"')));
});

test('a width that is not sampled is reported by name', () => {
  const s = selectLayout({ LAYOUT_WIDTHS: '123' }, ALL);
  assert.ok(s.problems.some((p) => p.includes('"123"')));
});

test('a non-numeric width is reported, not dropped', () => {
  const s = selectLayout({ LAYOUT_WIDTHS: '900,wide' }, ALL);
  assert.ok(s.problems.some((p) => p.includes('"wide"')));
});

test('one bad entry among good ones still counts', () => {
  const s = selectLayout({ LAYOUT_ROUTES: '/,/x' }, ALL);
  assert.equal(s.problems.length, 1);
});

test('an empty selection is a problem', () => {
  const s = selectLayout({ LAYOUT_ROUTES: '/x' }, ALL);
  assert.ok(s.problems.some((p) => p.includes('no route or no size')));
});

test('a run that measured nothing throws', () => {
  assert.throws(() => assertMeasured({}), /nothing was measured/);
  assert.doesNotThrow(() => assertMeasured({ a: [] }));
});
