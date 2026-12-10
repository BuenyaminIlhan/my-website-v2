import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as sass from 'sass';
import { checkErrorClass } from './lib/contrast-rules.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TOKENS = new Map([
  ['text', '#f2f0ea'],
  ['surface', '#17171a'],
  ['bg', '#0d0d0d'],
]);
const GROUNDS = ['surface', 'bg'];
const compileString = (scss) => sass.compileString(scss, { style: 'expanded' }).css;

test('a deliberately weak colour on .wz-error fails', () => {
  const css = compileString('.wz-error { color: #f44; }');
  const { problems } = checkErrorClass(css, 'wz-error', TOKENS, GROUNDS);
  assert.ok(problems.some((p) => p.includes('#f44')), problems.join('; '));
});

test('a token that is too weak on a ground fails', () => {
  const weak = new Map([...TOKENS, ['text', '#333333']]);
  const css = compileString('.wz-error { color: var(--sx-text); }');
  assert.ok(checkErrorClass(css, 'wz-error', weak, GROUNDS).problems.length > 0);
});

test('a missing target class fails instead of passing on nothing', () => {
  const css = compileString('.other { color: var(--sx-text); }');
  const { problems } = checkErrorClass(css, 'wz-error', TOKENS, GROUNDS);
  assert.match(problems[0], /no stylesheet has a rule for \.wz-error/);
});

test('a rule without a colour fails', () => {
  const css = compileString('.wz-error { margin: 0; }');
  assert.match(checkErrorClass(css, 'wz-error', TOKENS, GROUNDS).problems[0], /declares a colour/);
});

test('a link nested in the message is not the message', () => {
  const css = compileString('.wz-error { color: var(--sx-text); a { color: #f44; } }');
  assert.deepEqual(checkErrorClass(css, 'wz-error', TOKENS, GROUNDS).problems, []);
});

test('the real enquiry form stylesheet passes with the real tokens', () => {
  const tokenCss = compileString(readFileSync(join(root, 'src/styles/_next-tokens.scss'), 'utf8'));
  const hex = (name) => new RegExp('--sx-' + name + ':\\s*(#[0-9a-fA-F]{3,6})').exec(tokenCss)?.[1];
  const tokens = new Map(['text', 'surface', 'bg'].map((n) => [n, hex(n)]));
  const css = sass.compile(join(root, 'src/app/contact-wizard/contact-wizard.scss'), {
    style: 'expanded',
    loadPaths: [join(root, 'src')],
  }).css;
  const { problems, lines } = checkErrorClass(css, 'wz-error', tokens, GROUNDS);
  assert.deepEqual(problems, []);
  assert.ok(lines.length > 0);
});
