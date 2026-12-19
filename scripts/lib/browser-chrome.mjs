/**
 * Chrome through the DevTools protocol, as the layout guard always ran it.
 * Same small interface as browser-firefox.mjs:
 *   setViewport(width, height), open(url), evaluate(source), close(), name
 * plus send(method, params), the raw protocol, for the button guard (it forces
 * :hover and reads computed style through the CSS domain).
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { assertSandboxedChrome, freshDir, removeDir } from './browser-launch.mjs';
import { GROUP, guardCleanup, onceAsync, stopProcess } from './run-cleanup.mjs';

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** CHROME_PATH, else the usual install locations. Undefined when none exists. */
export function findChrome(env = process.env) {
  return env.CHROME_PATH ?? [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].find(p => existsSync(p));
}

/* With --remote-debugging-port=0 Chrome picks a free port itself and writes it
   into DevToolsActivePort in its profile: first line the port. */
function activePort(profile) {
  try {
    const port = Number(readFileSync(join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0]);
    return port > 0 ? port : null;
  } catch {
    return null;
  }
}

async function connect(profile) {
  for (let i = 0; i < 40; i++) {
    try {
      const port = activePort(profile);
      if (port === null) throw new Error('no port yet');
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const page = (await res.json()).find(t => t.type === 'page');
      if (page) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
        return ws;
      }
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error('Chrome did not expose its debugging port');
}

/**
 * The command line: headless, its own profile, a debugging port Chrome picks
 * itself. Never without the sandbox; assertSandboxedChrome makes sure of that.
 */
export function chromeArgs(profile) {
  return assertSandboxedChrome([
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ]);
}

/* A fresh profile per run, removed again on close, and a port Chrome picks: a
   Chrome left running from an earlier run can never answer in its place. */
export async function startChrome(path) {
  const profile = freshDir('cdp-guard');
  /* detached: Chrome leads its own process group, so its helper processes end with it. */
  const chrome = spawn(path, chromeArgs(profile), { stdio: 'ignore', detached: GROUP });
  /* A binary that does not start: connect() reports it, the profile still goes. */
  chrome.once('error', () => {});
  /* Once per run; Chrome holds the profile until it is gone, so wait first. */
  const stop = onceAsync(async () => {
    await stopProcess(chrome);
    removeDir(profile);
  });
  guardCleanup.add(stop);

  let socket;
  let msgId = 0;
  const send = (method, params = {}) => {
    const id = ++msgId;
    return new Promise((resolve, reject) => {
      const onMessage = event => {
        const msg = JSON.parse(event.data);
        if (msg.id !== id) return;
        socket.removeEventListener('message', onMessage);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      };
      socket.addEventListener('message', onMessage);
      socket.send(JSON.stringify({ id, method, params }));
    });
  };

  let version;
  try {
    socket = await connect(profile);
    await send('Page.enable');
    /* "HeadlessChrome/131.0.6778.85": the version names the measurement, so two
       sweeps from different major versions are not compared as one. */
    version = (await send('Browser.getVersion')).product.split('/')[1];
  } catch (error) {
    await stop();
    throw error;
  }

  return {
    name: `Chrome ${version} (DevTools protocol)`,
    framed: false,
    send,
    /* mobile:false on purpose. Chrome's mobile emulation widens the layout
       viewport to the document's scroll width, so a fixed header then measures
       wider than the screen and masks which element caused the overflow. */
    setViewport: (width, height) => send('Emulation.setDeviceMetricsOverride', {
      width, height, deviceScaleFactor: 1, mobile: false,
    }),
    open: url => send('Page.navigate', { url }),
    async evaluate(source) {
      const { result, exceptionDetails } = await send('Runtime.evaluate', {
        returnByValue: true, awaitPromise: true, expression: source,
      });
      if (exceptionDetails) {
        throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      }
      return result.value;
    },
    /** The visible part of the page as a PNG buffer (for the scene recorder). */
    async screenshot() {
      const { data } = await send('Page.captureScreenshot', { format: 'png' });
      return Buffer.from(data, 'base64');
    },
    async close() {
      socket?.close();
      await stop();
    },
  };
}
