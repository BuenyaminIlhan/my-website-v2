import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';

import { assertSandboxedChrome, firefoxEnv, freePort, freshDir, removeDir } from './lib/browser-launch.mjs';
import { chromeArgs } from './lib/browser-chrome.mjs';

test('Chrome starts with its own profile, a port it picks itself, and its sandbox', () => {
  const args = chromeArgs('/tmp/x/profile');
  assert.ok(args.includes('--user-data-dir=/tmp/x/profile'));
  assert.ok(args.includes('--remote-debugging-port=0'));
  assert.ok(!args.some(arg => /sandbox/.test(arg)));
});

test('a Chrome command line without the sandbox is refused', () => {
  for (const off of ['--no-sandbox', '--disable-setuid-sandbox', '--no-zygote-sandbox']) {
    assert.throws(() => assertSandboxedChrome(['--headless=new', off]), /without its sandbox/);
  }
  assert.deepEqual(assertSandboxedChrome(['--headless=new']), ['--headless=new']);
});

test('Firefox gets a scratch HOME and none of the variables that switch its sandbox off', () => {
  const env = firefoxEnv({
    PATH: '/usr/bin', HOME: '/home/me',
    MOZ_DISABLE_CONTENT_SANDBOX: '1', MOZ_DISABLE_GMP_SANDBOX: '1', MOZ_DISABLE_SOCKET_PROCESS_SANDBOX: '1',
  }, '/tmp/scratch');
  assert.deepEqual(env, { PATH: '/usr/bin', HOME: '/tmp/scratch' });
});

test('every run gets a new folder under the temp directory, and it can go again', () => {
  const a = freshDir('guard-test');
  const b = freshDir('guard-test');
  try {
    assert.notEqual(a, b);
    assert.ok(a.startsWith(tmpdir()));
    assert.ok(existsSync(a));
  } finally {
    removeDir(a);
    removeDir(b);
  }
  assert.ok(!existsSync(a));
  removeDir(a);
});

test('the port handed out is free to listen on', async () => {
  const port = await freePort();
  assert.ok(port > 0);
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  await new Promise(resolve => server.close(resolve));
});

test('Firefox\'s temp folder can move into the run\'s own folder, so its profile goes with it', () => {
  const env = firefoxEnv({ PATH: '/usr/bin' }, '/tmp/scratch', '/tmp/scratch/tmp');
  assert.deepEqual(env, { PATH: '/usr/bin', HOME: '/tmp/scratch', TMPDIR: '/tmp/scratch/tmp', TEMP: '/tmp/scratch/tmp', TMP: '/tmp/scratch/tmp' });
});
