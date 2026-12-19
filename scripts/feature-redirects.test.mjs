/** node --test scripts/feature-redirects.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { redirectRules, redirectedAway, withRedirects } from './lib/feature-redirects.mjs';

const routes = JSON.parse(readFileSync(new URL('../src/app/i18n/routes.json', import.meta.url), 'utf8'));
const baseUrl = 'https://softlyx.de';

test('adds no rule while the switch is off', () => {
  assert.deepEqual(redirectRules({ routes, features: { positioningV2: false }, baseUrl }), []);
  assert.deepEqual(redirectedAway({ routes, features: {} }), []);
});

test('sends the office assistant to the voice quote while positioningV2 is on', () => {
  const features = { positioningV2: true };
  assert.deepEqual(redirectRules({ routes, features, baseUrl }), [
    'RewriteRule ^buero-assistent/?$ https://softlyx.de/angebot-aus-sprachnotiz/ [R=301,L]',
  ]);
  assert.deepEqual(redirectedAway({ routes, features }), ['buero-assistent']);
});

test('puts the block after RewriteEngine On and refuses to do it twice', () => {
  const rules = ['RewriteRule ^a/?$ https://softlyx.de/b/ [R=301,L]'];
  const out = withRedirects('RewriteEngine On\n\nRewriteRule x y\n', rules);
  assert.match(out, /^RewriteEngine On\n\n# feature-redirects[^\n]*\nRewriteRule \^a\/\?\$/);
  assert.throws(() => withRedirects(out, rules), /already holds/);
  assert.equal(withRedirects('RewriteEngine On\n', []), 'RewriteEngine On\n');
  assert.throws(() => withRedirects('Options None\n', rules), /RewriteEngine On/);
});

test('every redirect names pages that exist in German', () => {
  for (const moves of Object.values(routes.redirected)) {
    for (const [from, to] of Object.entries(moves)) {
      assert.ok(routes.pages[from]?.de, from);
      assert.ok(routes.pages[to]?.de, to);
    }
  }
});
