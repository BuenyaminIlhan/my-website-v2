/** node --test scripts/page-rules.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { euroIn, foreignResources, germanProviderIn, namesTurgutlu } from './lib/page-rules.mjs';

test('finds a Euro sign or word, and nothing in a clean page', () => {
  assert.equal(euroIn('<p>ab 1.900 € einmalig</p>'), '€');
  assert.equal(euroIn('<p>49 EUR</p>'), 'EUR');
  assert.equal(euroIn('<p>Europa und Eurovision</p>'), null);
  assert.equal(euroIn('<p>Fiyat sonra</p>'), null);
});

test('finds scripts, frames, images and links from a foreign domain, not own domains or plain anchors', () => {
  const html = [
    '<script src="https://maps.googleapis.com/x.js"></script>',
    '<iframe src="https://www.youtube.com/embed/1"></iframe>',
    '<img src="https://lh3.googleusercontent.com/a.png">',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css">',
    '<link rel="alternate" hreflang="tr" href="https://softlyx.tr/">',
    '<link rel="canonical" href="https://softlyx.de/">',
    '<a href="https://g.page/r/abc/review">Bewertung schreiben</a>',
  ].join('\n');
  assert.deepEqual(foreignResources(html), [
    'script maps.googleapis.com', 'iframe www.youtube.com', 'img lh3.googleusercontent.com', 'link fonts.googleapis.com',
  ]);
});

test('finds German provider data, and accepts a Turkish Künye naming Turgutlu', () => {
  assert.equal(germanProviderIn('<p>53721 Siegburg, Almanya</p>'), 'Siegburg');
  assert.equal(germanProviderIn('<p>USt-IdNr.: DE365661578</p>'), 'DE365661578');
  assert.equal(germanProviderIn('<p>LDI NRW</p>'), 'LDI NRW');
  assert.equal(germanProviderIn('<p>45400 Turgutlu / Manisa, Türkiye</p>'), null);
  assert.equal(namesTurgutlu('<p>45400 Turgutlu / Manisa</p>'), true);
  assert.equal(namesTurgutlu('<p>53721 Siegburg</p>'), false);
});
