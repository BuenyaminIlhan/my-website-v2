/**
 * Chrome through the DevTools protocol, as the layout guard always ran it.
 * Same small interface as browser-firefox.mjs:
 *   setViewport(width, height), open(url), evaluate(source), close(), name
 * plus send(method, params), the raw protocol, for the button guard (it forces
 * :hover and reads computed style through the CSS domain).
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';

const PORT = 9422;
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

async function connect(port) {
  for (let i = 0; i < 40; i++) {
    try {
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

/* `port` and `profile` let a second guard run its own Chrome next to this one. */
export async function startChrome(path, { port = PORT, profile = 'cdp-layout-check' } = {}) {
  const chrome = spawn(path, [
    '--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${process.env.TEMP ?? '/tmp'}/${profile}`,
    'about:blank',
  ], { stdio: 'ignore' });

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

  try {
    socket = await connect(port);
    await send('Page.enable');
  } catch (error) {
    chrome.kill();
    throw error;
  }

  return {
    name: 'Chrome (DevTools protocol)',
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
    async close() {
      socket?.close();
      chrome.kill();
    },
  };
}
