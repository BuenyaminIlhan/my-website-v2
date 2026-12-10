import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  META_KEY, PROPS, PSEUDO_PROPS, compareSweeps, engineOf, formatComparison, markedRow,
  neverReported, normaliseClass, pickProps, rowKey, summarise,
} from './lib/button-rules.mjs';
import { emptyPoint, readStyles } from './lib/button-page.mjs';

const at = { route: '/blog/x', hover: false, index: 3, nodeName: 'A', id: '', cls: 'btn-primary btn-compact' };

/* A sweep in which every listed property shows up once. */
function fullSweep(browser = 'Firefox 159.0 (geckodriver)') {
  return {
    [META_KEY]: { browser },
    [rowKey(at)]: Object.fromEntries(PROPS.map(p => [p, 'x'])),
    [rowKey(at, '::before')]: Object.fromEntries(PSEUDO_PROPS.map(p => [p, 'y'])),
  };
}

test('a measurement is named by route, state, position, tag and id or classes', () => {
  assert.equal(rowKey(at), '/blog/x|rest|3|A|btn-primary');
  assert.equal(rowKey({ ...at, hover: true, id: 'cta' }, '::before'),
    '/blog/x|hover|3|A|cta::before');
  assert.equal(normaliseClass('btn-primary btn-compact'), 'btn-primary');
});

test('empty and unknown values are left out of a row', () => {
  const values = { color: 'red', opacity: '', cursor: undefined };
  assert.deepEqual(pickProps(p => values[p], ['color', 'opacity', 'cursor', 'display']), { color: 'red' });
});

test('a listed property no row reported is a hole, for the element and for ::before', () => {
  assert.deepEqual(neverReported(fullSweep()), []);
  const sweep = fullSweep();
  delete sweep[rowKey(at)]['min-height'];
  delete sweep[rowKey(at, '::before')].opacity;
  assert.deepEqual(neverReported(sweep), ['min-height', '::before opacity']);
});

test('identical sweeps compare clean', () => {
  const result = compareSweeps(fullSweep(), fullSweep());
  assert.deepEqual(result.changes, []);
  assert.equal(formatComparison(result, 'a', 'b').code, 0);
});

test('a change only in the hover state is reported, also one only on ::before', () => {
  const before = fullSweep();
  const after = fullSweep();
  const hover = rowKey({ ...at, hover: true });
  before[hover] = { 'padding-left': '28px' };
  after[hover] = { 'padding-left': '26px' };
  before[`${hover}::before`] = { opacity: '0' };
  after[`${hover}::before`] = { opacity: '1' };
  const result = compareSweeps(before, after);
  assert.deepEqual(result.changes.map(c => [c.key, c.prop, c.from, c.to]), [
    [hover, 'padding-left', '28px', '26px'],
    [`${hover}::before`, 'opacity', '0', '1'],
  ]);
  const { lines, code } = formatComparison(result, 'a', 'b');
  assert.equal(code, 1);
  assert.ok(lines.includes('Changed properties — 2:'));
});

test('a property that appears or disappears counts as a change', () => {
  const before = { k: { color: 'red' } };
  const after = { k: { color: 'red', opacity: '1' } };
  assert.deepEqual(compareSweeps(before, after).changes, [{ key: 'k', prop: 'opacity', from: undefined, to: '1' }]);
});

test('elements only on one side are listed, the browser note is not one of them', () => {
  const before = fullSweep();
  const after = { ...fullSweep(), '/|rest|0|A|new': { color: 'red' } };
  delete after[rowKey(at, '::before')];
  const result = compareSweeps(before, after);
  assert.deepEqual(result.onlyBefore, [rowKey(at, '::before')]);
  assert.deepEqual(result.onlyAfter, ['/|rest|0|A|new']);
  assert.equal(result.total, 2);
});

test('sweeps from two engines or two major versions are refused, two minor versions are not', () => {
  const mixed = compareSweeps(fullSweep('Chrome 131.0.6778.85 (DevTools protocol)'), fullSweep());
  assert.equal(mixed.sameEngine, false);
  assert.equal(formatComparison(mixed, 'a', 'b').code, 2);
  // Only the first word was compared once: 158 and 159 passed as one browser.
  assert.equal(compareSweeps(fullSweep('Firefox 158.0 (geckodriver)'), fullSweep()).sameEngine, false);
  assert.equal(compareSweeps(fullSweep('Firefox 159.0.1 (geckodriver)'), fullSweep()).sameEngine, true);
  // A note without a version (older Chrome sweeps) cannot vouch for one.
  assert.equal(compareSweeps(fullSweep('Chrome (DevTools protocol)'), fullSweep('Chrome (DevTools protocol)')).sameEngine, false);
  // A note on one side only is an unknown browser, not "the same": refused like a mismatch.
  const old = fullSweep();
  delete old[META_KEY];
  for (const [before, after] of [[old, fullSweep()], [fullSweep(), old]]) {
    const one = compareSweeps(before, after);
    assert.equal(one.sameEngine, false);
    const report = formatComparison(one, "a", "b");
    assert.equal(report.code, 2);
    assert.match(report.lines.join("\n"), /unknown/);
  }
});

test("two sweeps without any note are old baselines and still compare", () => {
  const a = fullSweep();
  const b = fullSweep();
  delete a[META_KEY];
  delete b[META_KEY];
  assert.equal(compareSweeps(a, b).sameEngine, true);
});

test('the engine is the browser name and its major version', () => {
  assert.equal(engineOf({ browser: 'Firefox 159.0 (geckodriver)' }), 'Firefox 159');
  assert.equal(engineOf({ browser: 'Chrome 131.0.6778.85 (DevTools protocol)' }), 'Chrome 131');
  assert.equal(engineOf({ browser: 'Chrome (DevTools protocol)' }), null);
  assert.equal(engineOf(undefined), null);
});

test('a row measured in the wrong state is marked, hover and rest alike', () => {
  assert.deepEqual(markedRow({ color: 'red' }, true, true), { color: 'red' });
  assert.deepEqual(markedRow({ color: 'red' }, true, false), { color: 'red', 'hover-reached': 'no' });
  assert.deepEqual(markedRow({ color: 'red' }, false, false), { color: 'red', 'hover-at-rest': 'yes' });
});

test('rows not measured in their state are counted, named, and end the diff with 2, not 0', () => {
  const before = fullSweep();
  const after = fullSweep();
  const hover = rowKey({ ...at, hover: true });
  const rest = rowKey({ ...at, index: 4 });
  // Identical on both sides, so they used to pass as "no change".
  before[hover] = after[hover] = { color: 'red', 'hover-reached': 'no' };
  before[rest] = after[rest] = { color: 'red', 'hover-at-rest': 'yes' };
  const result = compareSweeps(before, after);
  assert.deepEqual(result.changes, []);
  assert.deepEqual(result.unreached, [hover, rest].sort());
  const { lines, code } = formatComparison(result, 'a', 'b');
  assert.equal(code, 2);
  assert.ok(lines.some(l => l.includes(hover)));
  assert.ok(lines.some(l => l.includes(rest)));
  assert.ok(lines.some(l => /— 2:$/.test(l)));
});

test('an unreached row on one side only counts too, and real changes still end with 1', () => {
  const before = fullSweep();
  const after = fullSweep();
  const hover = rowKey({ ...at, hover: true });
  before[hover] = { color: 'red' };
  after[hover] = { color: 'red', 'hover-reached': 'no' };
  const result = compareSweeps(before, after);
  assert.deepEqual(result.unreached, [hover]);
  assert.equal(formatComparison(result, 'a', 'b').code, 1);
});

test('the pointer parks on a point that touches no measured element', () => {
  const measured = { closest: () => ({}), querySelector: () => null };
  const holder = { closest: () => null, querySelector: () => ({}) };
  const empty = { closest: () => null, querySelector: () => null };
  const at = (x, y) => (y < 50 ? empty : x < 70 ? measured : holder);
  globalThis.document = { elementFromPoint: at };
  try {
    // From the bottom up, left half skipped: (60,59) hits a measured element.
    assert.deepEqual(emptyPoint('.sx-btn', 120, 100, 20), { x: 60, y: 39 });
    globalThis.document = { elementFromPoint: () => measured };
    assert.equal(emptyPoint('.sx-btn', 120, 100, 20), null);
  } finally {
    delete globalThis.document;
  }
});

test('the summary groups changes by element and state across routes', () => {
  const changes = [
    { key: '/blog/a|rest|0|A|btn-primary', prop: 'font-family' },
    { key: '/blog/b|rest|0|A|btn-primary', prop: 'border-top-left-radius' },
    { key: '/blog/b|hover|0|A|btn-primary::before', prop: 'opacity' },
  ];
  assert.deepEqual(summarise(changes), [
    { who: 'A btn-primary (rest)', routes: ['/blog/a', '/blog/b'], props: ['border-top-left-radius', 'font-family'] },
    { who: 'A btn-primary::before (hover)', routes: ['/blog/b'], props: ['opacity'] },
  ]);
});

test('the page reader returns element and ::before, without empty values', () => {
  const styles = {
    element: { color: 'red', opacity: '' },
    before: { content: '""', opacity: '0' },
  };
  const fake = which => ({ getPropertyValue: p => styles[which][p] ?? '' });
  globalThis.getComputedStyle = (el, pseudo) => fake(pseudo ? 'before' : 'element');
  try {
    assert.deepEqual(readStyles({}, ['color', 'opacity'], ['content', 'opacity']), {
      element: { color: 'red' },
      before: { content: '""', opacity: '0' },
    });
  } finally {
    delete globalThis.getComputedStyle;
  }
});
