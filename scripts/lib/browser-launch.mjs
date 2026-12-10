/**
 * What both browser modules need to start a browser that is the guard's own:
 * a fresh scratch folder per run, a port nobody else holds, and the promise that
 * no browser ever starts with its sandbox switched off.
 *
 * Fixed folders and ports let a guard attach to a browser that was still running
 * from an earlier run (or from the other guard) and measure in it: an old Chrome
 * on a fixed port once shifted the layout guard's numbers. A folder made per run
 * and a port the system hands out cannot be shared by accident.
 */
import { mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** A new, empty folder under the system's temp directory, named after `prefix`. */
export function freshDir(prefix) {
  return mkdtempSync(join(tmpdir(), `${prefix}-`));
}

/** Removes a folder made by freshDir; a folder that is already gone is fine. */
export function removeDir(dir) {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

/** A port on 127.0.0.1 that was free a moment ago: the system picks it. */
export function freePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/* Chrome's switches that run it without its sandbox. */
const CHROME_UNSANDBOXED = ['--no-sandbox', '--disable-setuid-sandbox', '--no-zygote-sandbox', '--disable-namespace-sandbox'];

/** Throws if a Chrome command line would switch the sandbox off. */
export function assertSandboxedChrome(args) {
  const off = args.filter(arg => CHROME_UNSANDBOXED.some(flag => arg === flag || arg.startsWith(flag + '=')));
  if (off.length) throw new Error(`refusing to start Chrome without its sandbox: ${off.join(' ')}`);
  return args;
}

/**
 * The environment for geckodriver and the Firefox it starts: HOME pointed at a
 * scratch folder, and every MOZ_DISABLE_..._SANDBOX variable dropped, so a
 * variable left in the shell can never start Firefox without its sandbox. With
 * `tmp`, the temp folder moves there too: geckodriver makes the real Firefox
 * profile (rust_mozprofile*) in the system temp folder, so removing the run's
 * own folder takes the profile along.
 */
export function firefoxEnv(env, home, tmp) {
  const kept = Object.entries(env).filter(([key]) => !/^MOZ_DISABLE_\w*SANDBOX\w*$/.test(key));
  const temp = tmp ? { TMPDIR: tmp, TEMP: tmp, TMP: tmp } : {};
  return { ...Object.fromEntries(kept), HOME: home, ...temp };
}
