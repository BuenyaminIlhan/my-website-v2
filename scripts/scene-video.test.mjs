/** node --test scripts/scene-video.test.mjs */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FPS, FORMATS, STEP_TEXTS, allClips, clipName, ffmpegArgs, frameCount, frameTime, srtOf, srtTime, totalMs } from './lib/scene-video.mjs';
import { sceneDe } from '../src/app/i18n/sections/scene.de.ts';
import { sceneTr } from '../src/app/i18n/sections/scene.tr.ts';

test('plans 18 clips: two languages, three trades, three formats, each with its own name', () => {
  const clips = allClips();
  assert.equal(clips.length, 18);
  assert.equal(new Set(clips.map(c => clipName(c.lang, c.trade, c.format))).size, 18);
  assert.deepEqual(FORMATS, { '16x9': [1920, 1080], '9x16': [1080, 1920], '1x1': [1080, 1080] });
});

test('every clip lasts 15 to 25 seconds at 30 fps, with the same number of pictures on every call', () => {
  assert.equal(FPS, 30);
  assert.ok(totalMs() >= 15_000 && totalMs() <= 25_000, `${totalMs()} ms`);
  assert.equal(frameCount(), frameCount());
  assert.equal(frameCount(), Math.round((totalMs() / 1000) * 30));
  assert.equal(frameTime(0), 0);
  assert.equal(frameTime(30), 1000);
});

test('writes the subtitles word for word from the step texts of the website', () => {
  for (const [lang, text] of [['de', sceneDe], ['tr', sceneTr]]) {
    assert.deepEqual(STEP_TEXTS[lang], text.steps);
    const blocks = srtOf(lang).trim().split('\n\n');
    assert.equal(blocks.length, 5);
    blocks.forEach((block, i) => {
      const [index, times, ...words] = block.split('\n');
      assert.equal(index, String(i + 1));
      assert.match(times, /^\d\d:\d\d:\d\d,\d{3} --> \d\d:\d\d:\d\d,\d{3}$/);
      assert.equal(words.join('\n'), text.steps[i]);
    });
  }
});

test('lets the subtitles follow the timeline and keep the last one over the closing card', () => {
  const blocks = srtOf('de').trim().split('\n\n').map(b => b.split('\n')[1]);
  assert.equal(blocks[0], '00:00:00,000 --> 00:00:03,500');
  assert.equal(blocks[1], '00:00:03,500 --> 00:00:07,000');
  assert.equal(blocks[4].split(' --> ')[1], srtTime(totalMs()));
});

test('builds the ffmpeg call for H.264, yuv420p, 30 fps', () => {
  const a = ffmpegArgs('/frames', '/out/a.mp4').join(' ');
  assert.match(a, /-framerate 30 -i \/frames\/%05d\.png/);
  assert.match(a, /-c:v libx264 -pix_fmt yuv420p -r 30/);
});

test('keeps the clips out of the repository', () => {
  assert.match(readFileSync(new URL('../.gitignore', import.meta.url), 'utf8'), /^\/video\/out\/?$/m);
});
