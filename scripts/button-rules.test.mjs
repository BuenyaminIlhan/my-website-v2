import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  META_KEY, PROPS, PSEUDO_PROPS, compareSweeps, formatComparison, markupProblem,
  neverReported, normaliseClass, pickProps, rowKey, summarise,
} from './lib/button-rules.mjs';
import { readStyles } from './lib/button-page.mjs';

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
  assert.equal(rowKey({ ...at, hover: true, id: 'synthetic-btn-next' }, '::before'),
    '/blog/x|hover|3|A|synthetic-btn-next::before');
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

test('sweeps from two engines are refused, two versions of one are not', () => {
  const mixed = compareSweeps(fullSweep('Chrome (DevTools protocol)'), fullSweep());
  assert.equal(mixed.sameEngine, false);
  assert.equal(formatComparison(mixed, 'a', 'b').code, 2);
  assert.equal(compareSweeps(fullSweep('Firefox 158.0 (geckodriver)'), fullSweep()).sameEngine, true);
  const old = fullSweep();
  delete old[META_KEY];
  assert.equal(compareSweeps(old, fullSweep()).sameEngine, true);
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

test('the markup check wants a defined ghost or quiet button in the markup', () => {
  assert.equal(markupProblem('"btn-ghost" .btn-ghost{}'), null);
  assert.equal(markupProblem('"btn-ghost x" .btn-ghost>span{}'), null);
  assert.match(markupProblem('"btn-quiet" .btn-ghost{}'), /uses "btn-quiet" but no rule defines it/);
  assert.match(markupProblem('.btn-ghost{} .btn-quiet{}'), /neither/);
  assert.match(markupProblem('"btn-ghost" .btn-ghost-x{}'), /uses "btn-ghost"/);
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
