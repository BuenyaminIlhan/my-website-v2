/**
 * Firefox through geckodriver and the W3C WebDriver protocol, plain fetch over
 * HTTP. For machines without Chrome. Same interface as browser-chrome.mjs:
 *   setViewport(width, height), open(url), evaluate(source), close(), name
 * plus what the button guard needs for a real hover (Firefox has no way to
 * force :hover from outside): execute(script, args), findAll(selector) and
 * pointerTo(element), which moves the mouse through WebDriver actions.
 *
 * Narrow widths: a Firefox window cannot be made narrower than about 500px,
 * headless or not, through the window rect or through --width. Below that the
 * page is loaded into an iframe of exactly the asked size inside the window, and
 * every script runs inside that frame. Media queries, fixed positioning and
 * innerWidth all answer to the frame's viewport there. `framed` says which way
 * the current size was reached.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { firefoxEnv, freePort, freshDir, removeDir } from './browser-launch.mjs';
import { GROUP, guardCleanup, onceAsync, stopProcess } from './run-cleanup.mjs';

const ELEMENT = 'element-6066-11e4-a52e-4f735466cecf';
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* Newest Playwright Firefox first: it starts headless without a system sandbox. */
function playwrightFirefoxes() {
  const cache = join(homedir(), '.cache', 'ms-playwright');
  if (!existsSync(cache)) return [];
  return readdirSync(cache)
    .filter(d => /^firefox-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]))
    .map(d => join(cache, d, 'firefox', 'firefox'));
}

/** GECKODRIVER_PATH and FIREFOX_PATH, else known locations. Null when either is missing. */
export function findFirefox(env = process.env) {
  const driver = env.GECKODRIVER_PATH ?? [
    /* The snap's own binary; the /snap/bin wrapper does not start in a sandbox. */
    '/snap/firefox/current/usr/lib/firefox/geckodriver',
    '/usr/local/bin/geckodriver',
    '/usr/bin/geckodriver',
    'C:/Program Files/geckodriver/geckodriver.exe',
  ].find(p => existsSync(p));
  const binary = env.FIREFOX_PATH ?? [
    join(homedir(), '.cache/ms-playwright/firefox-1572/firefox/firefox'),
    ...playwrightFirefoxes(),
    '/usr/lib/firefox/firefox',
    'C:/Program Files/Mozilla Firefox/firefox.exe',
    '/Applications/Firefox.app/Contents/MacOS/firefox',
  ].find(p => existsSync(p));
  return driver && binary ? { driver, binary } : null;
}

async function call(port, method, path, body) {
  const res = await fetch(`http://127.0.0.1:${port}${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const { value } = await res.json();
  if (!res.ok) throw new Error(`${value?.error ?? res.status}: ${value?.message ?? ''}`.trim());
  return value;
}

async function waitForDriver(proc, port) {
  for (let i = 0; i < 40; i++) {
    if (proc.exitCode !== null) throw new Error(`geckodriver exited with code ${proc.exitCode}`);
    try {
      if ((await call(port, 'GET', '/status')).ready !== undefined) return;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('geckodriver did not answer on its port');
}

/**
 * Starts geckodriver and one Firefox session. HOME points to a scratch folder,
 * so nothing touches the user's own Firefox profile: a fresh one per run that
 * close() removes again, or LAYOUT_FIREFOX_HOME, which is kept. The driver gets
 * a port the system handed out a moment before, never a fixed one, so a driver
 * left running from an earlier run cannot answer in its place. The sandbox stays
 * on: firefoxEnv drops every variable that would switch it off.
 */
export async function startFirefox({ driver, binary }, env = process.env) {
  const own = env.LAYOUT_FIREFOX_HOME === undefined;
  const home = own ? freshDir('firefox-guard-home') : env.LAYOUT_FIREFOX_HOME;
  if (!own) mkdirSync(home, { recursive: true });
  const port = await freePort();
  /* The Firefox profile goes into the run's own folder (see firefoxEnv). */
  const tmp = join(home, 'tmp');
  mkdirSync(tmp, { recursive: true });
  /* detached: the driver leads its own process group, so ending it ends the
     Firefox it started too, even when DELETE /session never happened. */
  const proc = spawn(driver, ['--port', String(port)], { stdio: 'ignore', detached: GROUP, env: firefoxEnv(env, home, tmp) });
  proc.on('error', () => { /* reported by waitForDriver through exitCode */ });
  /* Once per run: wait until driver and browser are gone, only then remove
     the folder (the kept LAYOUT_FIREFOX_HOME loses just its profile folder). */
  const cleanUp = onceAsync(async () => {
    await stopProcess(proc);
    removeDir(own ? home : tmp);
  });
  guardCleanup.add(cleanUp);

  let id;
  try {
    await waitForDriver(proc, port);
    const session = await call(port, 'POST', '/session', { capabilities: { alwaysMatch: {
      browserName: 'firefox',
      pageLoadStrategy: 'normal',
      'moz:firefoxOptions': {
        binary,
        args: ['-headless'],
        /* Overlay scrollbars take no width, like Chrome's --hide-scrollbars and
           like a phone: the page is exactly as wide as the window. */
        prefs: { 'ui.useOverlayScrollbars': 1 },
      },
    } } });
    id = session.sessionId;
    const send = (method, path, body) => call(port, method, path, body);
    return firefoxDriver(cleanUp, send, id, `Firefox ${session.capabilities.browserVersion} (geckodriver)`);
  } catch (error) {
    await cleanUp();
    throw error;
  }
}

function firefoxDriver(cleanUp, call, id, name) {
  const s = path => `/session/${id}${path}`;
  const exec = script => call('POST', s('/execute/sync'), { script, args: [] });
  const toTop = () => call('POST', s('/frame'), { id: null });
  const setRect = (width, height) => call('POST', s('/window/rect'), { width, height });
  let size = null;

  return {
    name,
    framed: false,

    async setViewport(width, height) {
      await toTop();
      const [dx, dy] = await exec('return [outerWidth - innerWidth, outerHeight - innerHeight]');
      await setRect(width + dx, height + dy);
      const [w, h] = await exec('return [innerWidth, innerHeight]');
      this.framed = w !== width || h !== height;
      /* Too narrow for a window: keep the window at least the frame's size. */
      if (this.framed) await setRect(Math.max(width, w) + dx, Math.max(height, h) + dy);
      size = { width, height };
    },

    async open(url) {
      await toTop();
      if (!this.framed) {
        await call('POST', s('/url'), { url });
        return;
      }
      await call('POST', s('/url'), { url: 'about:blank' });
      await exec(`return new Promise((done, fail) => {
        document.documentElement.style.margin = '0';
        document.body.style.margin = '0';
        const frame = document.createElement('iframe');
        frame.style.cssText = 'display:block;border:0;width:${size.width}px;height:${size.height}px';
        frame.onload = () => done(true);
        setTimeout(() => fail(new Error('the page did not load in its frame')), 30000);
        frame.src = ${JSON.stringify(url)};
        document.body.appendChild(frame);
      })`);
      const frame = await call('POST', s('/element'), { using: 'css selector', value: 'iframe' });
      await call('POST', s('/frame'), { id: { [ELEMENT]: frame[ELEMENT] } });
    },

    evaluate: source => exec(`return (${source});`),

    /** The visible part of the page as a PNG buffer (for the scene recorder). */
    async screenshot() {
      return Buffer.from(await call('GET', s('/screenshot')), 'base64');
    },

    /** A script with arguments; element references from findAll pass as is. */
    execute: (script, args = []) => call('POST', s('/execute/sync'), { script, args }),

    /** Element references for every match, in document order. */
    findAll: selector => call('POST', s('/elements'), { using: 'css selector', value: selector }),

    /* The mouse to the centre of `element` (which must be inside the
       viewport, actions do not scroll). A real pointer, so :hover follows as
       for a visitor. */
    pointerTo: element => call('POST', s('/actions'), { actions: [{
      type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' },
      actions: [{ type: 'pointerMove', duration: 0, origin: element, x: 0, y: 0 }],
    }] }),

    /** The mouse to a point of the viewport, in CSS pixels. */
    pointerAt: (x, y) => call('POST', s('/actions'), { actions: [{
      type: 'pointer', id: 'mouse', parameters: { pointerType: 'mouse' },
      actions: [{ type: 'pointerMove', duration: 0, origin: 'viewport', x: Math.round(x), y: Math.round(y) }],
    }] }),

    async close() {
      try {
        await call('DELETE', s(''));
      } finally {
        await cleanUp();
      }
    },
  };
}
