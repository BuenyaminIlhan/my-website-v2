// Films the scene "from paper chaos to one place" into MP4 clips with subtitles, one per language,
// trade and format (concept of 2026-12-19, section 9). Not part of the build, no new dependency:
// it needs a browser the layout guard also uses (Chrome, else Firefox with geckodriver) and ffmpeg.
//
//   npm run video:scene                       all 18 clips into video/out/
//   node scripts/record-scene.mjs --lang de --trade handwerk --format 16x9     one clip
//
// The clips come from the built sites: build both with the switch features.scene on first
// (temporarily set "scene": true in src/app/config/features.json, run `npm run build` and
// `npm run build:tr`, set it back). The recorder drives the page frame by frame
// (window.__sceneRecorder), so two runs give the same number of pictures. The clips stay out of
// the repository (video/out is ignored) and are published by sales only with the owner's yes.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChrome, startChrome } from './lib/browser-chrome.mjs';
import { findFirefox, startFirefox } from './lib/browser-firefox.mjs';
import { guardCleanup, installSignalHandlers } from './lib/run-cleanup.mjs';
import { serveStatic } from './lib/static-server.mjs';
import { readSites } from './site-config-reader.mjs';
import { FORMATS, SCENE_SLUGS, allClips, clipName, ffmpegArgs, frameCount, frameTime, srtOf } from './lib/scene-video.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = new Map(process.argv.slice(2).map((a, i, all) => (a.startsWith('--') ? [a.slice(2), all[i + 1]] : null)).filter(Boolean));
const outDir = join(root, args.get('out') ?? 'video/out');

const clips = allClips().filter(c =>
  (!args.has('lang') || c.lang === args.get('lang')) &&
  (!args.has('trade') || c.trade === args.get('trade')) &&
  (!args.has('format') || c.format === args.get('format')));
if (clips.length === 0) {
  console.error('No clip matches --lang/--trade/--format.');
  process.exit(2);
}

const ffmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' });
if (ffmpeg.status !== 0) {
  console.error('ffmpeg was not found on PATH. Install it (the recorder only needs the plain ffmpeg package).');
  process.exit(2);
}

async function startBrowser() {
  const chrome = findChrome(process.env);
  if (chrome) return startChrome(chrome);
  const firefox = findFirefox(process.env);
  if (firefox) return startFirefox(firefox, process.env);
  throw new Error('No browser: set CHROME_PATH, or install Firefox with geckodriver (see scripts/lib/browser-firefox.mjs).');
}

async function until(browser, expression, what) {
  for (let i = 0; i < 100; i++) {
    if (await browser.evaluate(expression)) return;
    await new Promise(r => setTimeout(r, 100));
  }
  throw new Error(`timed out waiting for ${what}`);
}

/** Films one clip: the pictures into `frames`, same picture again while nothing moves. */
async function film(browser, base, clip, frames) {
  const [width, height] = FORMATS[clip.format];
  await browser.setViewport(width, height);
  await browser.open(`${base}/${SCENE_SLUGS[clip.lang]}/?trade=${clip.trade}&format=${clip.format}&manual=1`);
  await until(browser, '!!window.__sceneRecorder && document.querySelector(".src") !== null', 'the recording stand');
  let picture = null;
  const total = frameCount();
  for (let i = 0; i < total; i++) {
    const { settling } = await browser.evaluate(`window.__sceneRecorder.seek(${frameTime(i)})`);
    if (picture === null || settling) picture = await browser.screenshot();
    writeFileSync(join(frames, `${String(i + 1).padStart(5, '0')}.png`), picture);
  }
}

async function main() {
  installSignalHandlers(guardCleanup);
  const sites = readSites();
  const servers = {};
  for (const lang of new Set(clips.map(c => c.lang))) {
    const dist = join(root, sites[lang].outDir);
    if (!existsSync(join(dist, SCENE_SLUGS[lang], 'index.html'))) {
      console.error(`${dist}/${SCENE_SLUGS[lang]}/ is missing: build the ${lang} site with "scene": true in src/app/config/features.json first.`);
      process.exit(2);
    }
    servers[lang] = await serveStatic(dist);
  }
  const browser = await startBrowser();
  mkdirSync(outDir, { recursive: true });
  try {
    for (const clip of clips) {
      const name = clipName(clip.lang, clip.trade, clip.format);
      const frames = mkdtempSync(join(tmpdir(), `scene-${name}-`));
      try {
        await film(browser, servers[clip.lang].url, clip, frames);
        const made = spawnSync('ffmpeg', ffmpegArgs(frames, join(outDir, `${name}.mp4`)), { encoding: 'utf8' });
        if (made.status !== 0) throw new Error(`ffmpeg failed for ${name}: ${made.stderr}`);
        writeFileSync(join(outDir, `${name}.srt`), srtOf(clip.lang));
        console.log(`ok   ${name}.mp4  ${readdirSync(frames).length} pictures`);
      } finally {
        rmSync(frames, { recursive: true, force: true });
      }
    }
  } finally {
    await browser.close();
    await Promise.all(Object.values(servers).map(s => s.close()));
  }
}

main().catch(error => {
  console.error(error.message);
  process.exit(1);
});
