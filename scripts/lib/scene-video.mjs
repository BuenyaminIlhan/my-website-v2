/**
 * The plan of the scene videos, as pure functions (scripts/record-scene.mjs does the filming,
 * scripts/scene-video.test.mjs pins this). The step texts and the timeline are read from the
 * same TypeScript files the website uses; Node strips their types, so there is no second copy.
 */
import { sceneDe } from '../../src/app/i18n/sections/scene.de.ts';
import { sceneTr } from '../../src/app/i18n/sections/scene.tr.ts';
import { SCENE_TIMELINE } from '../../src/app/home/sections/scene/scene.timeline.ts';

export const FPS = 30;
/** The last card after the scene, in milliseconds (END_CARD_MS in scene-page.ts). */
export const END_CARD_MS = 2500;
export const TRADES = ['handwerk', 'buero', 'lager'];
export const LANGS = ['de', 'tr'];
/** Picture size of each format in pixels, as the file will have it. */
export const FORMATS = { '16x9': [1920, 1080], '9x16': [1080, 1920], '1x1': [1080, 1080] };
/** The route of the recording page per language (routes.json "szene"). */
export const SCENE_SLUGS = { de: 'szene', tr: 'sahne' };
export const STEP_TEXTS = { de: sceneDe.steps, tr: sceneTr.steps };

export const totalMs = () => SCENE_TIMELINE.reduce((sum, entry) => sum + entry.durationMs, 0) + END_CARD_MS;

/** How many pictures a clip has: the same number on every run. */
export const frameCount = (fps = FPS) => Math.round((totalMs() / 1000) * fps);

/** The point in time of picture `index`, in milliseconds. */
export const frameTime = (index, fps = FPS) => (index * 1000) / fps;

/** The name of one clip, without extension. */
export const clipName = (lang, trade, format) => `${lang}-${trade}-${format}`;

/** Every clip: 2 languages x 3 trades x 3 formats = 18. */
export function allClips() {
  return LANGS.flatMap((lang) => TRADES.flatMap((trade) => Object.keys(FORMATS).map((format) => ({ lang, trade, format }))));
}

const pad = (n, width) => String(n).padStart(width, '0');

/** 00:00:03,500 */
export function srtTime(ms) {
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  const s = Math.floor((ms % 60_000) / 1000);
  return `${pad(h, 2)}:${pad(m, 2)}:${pad(s, 2)},${pad(Math.round(ms % 1000), 3)}`;
}

/** The subtitles of a clip: the five step texts, word for word, each for the time of its step. */
export function srtOf(lang) {
  let at = 0;
  return SCENE_TIMELINE.map((entry, index) => {
    const start = at;
    at += entry.durationMs;
    // The last text stays until the end of the clip, over the closing card.
    const end = index === SCENE_TIMELINE.length - 1 ? at + END_CARD_MS : at;
    return `${index + 1}\n${srtTime(start)} --> ${srtTime(end)}\n${STEP_TEXTS[lang][entry.step - 1]}\n`;
  }).join('\n');
}

/** The ffmpeg arguments for numbered PNG pictures: H.264, 30 fps, yuv420p. */
export function ffmpegArgs(framesDir, out, fps = FPS) {
  return [
    '-y', '-loglevel', 'error', '-framerate', String(fps), '-i', `${framesDir}/%05d.png`,
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', out,
  ];
}
