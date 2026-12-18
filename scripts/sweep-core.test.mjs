// Runs scripts/deploy/sweep-core.sh against a fake lftp and a fake server directory.
// The sweep deletes on the live server, so its refusals are tested by behaviour, not
// by reading the script: each case checks which rm commands actually went out.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync, cpSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const CORE = new URL('./deploy/sweep-core.sh', import.meta.url).pathname;

/* A stand-in for lftp: understands the few commands the sweep sends, works on a
   directory that plays /website/, and logs every rm. */
const FAKE_LFTP = `#!/usr/bin/env node
const fs = require('fs'), path = require('path');
const root = process.env.FAKE_SERVER, log = process.env.FAKE_LOG;
const script = process.argv[process.argv.indexOf('-e') + 1];
fs.appendFileSync(log + '.argv', JSON.stringify(process.argv) + '\\n');
const counter = log + '.index-gets';
const web = (p) => path.join(root, p.replace(/^\\/website\\/?/, ''));
const walk = (dir, rel = '') => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
  e.isDirectory() ? ['/website/' + rel + e.name + '/', ...walk(path.join(dir, e.name), rel + e.name + '/')] : ['/website/' + rel + e.name]);
for (const raw of script.split(';')) {
  const cmd = raw.trim().split(/\\s+/);
  if (cmd[0] === 'get') {
    const src = web(cmd[1]);
    if (!fs.existsSync(src)) { console.error('get: ' + cmd[1] + ': No such file'); process.exit(1); }
    if (cmd[1] === '/website/index.html') {
      const n = (fs.existsSync(counter) ? Number(fs.readFileSync(counter, 'utf8')) : 0) + 1;
      fs.writeFileSync(counter, String(n));
      // FAKE_SWAP_AT: from this fetch of index.html on, another release is live
      // (1 = check A, 2 = the page fetch of check C, 3 = check A again after the answer).
      if (process.env.FAKE_SWAP_AT && n >= Number(process.env.FAKE_SWAP_AT)) fs.writeFileSync(src, '<html>main-OTHER9.js</html>');
    }
    fs.copyFileSync(src, cmd[3]);
  } else if (cmd[0] === 'find') {
    console.log('/website/'); for (const line of walk(root)) console.log(line);
  } else if (cmd[0] === 'rm') {
    fs.appendFileSync(log, cmd[2] + '\\n');
    // FAKE_RM_NOOP: like a real lftp whose rm -f did nothing, it still reports success.
    if (!process.env.FAKE_RM_NOOP) fs.rmSync(web(cmd[2]), { force: true });
  }
}
`;

const page = (...bundles) => `<!doctype html><html><head><link href="${bundles.find((b) => b.endsWith('.css'))}"></head>` +
  `<body>${bundles.filter((b) => b.endsWith('.js')).map((b) => `<script src="${b}"></script>`).join('')}` +
  `<script id="ng-state" type="application/json">{"__nghData__":[{"t":{"6":"t5"}}]}</script></body></html>`;

const NEW = ['main-NEW1.js', 'chunk-NEW2.js', 'styles-NEW3.css'];
const OLD = ['main-OLD1.js', 'chunk-OLD2.js'];

function setup(changeServer = () => {}) {
  const base = mkdtempSync(join(tmpdir(), 'sweep-test-'));
  const build = join(base, 'build');
  const server = join(base, 'server');
  const bin = join(base, 'bin');
  for (const dir of [build, join(build, 'kunden'), bin]) mkdirSync(dir, { recursive: true });
  writeFileSync(join(build, 'index.html'), page(...NEW));
  writeFileSync(join(build, 'kunden', 'index.html'), page(...NEW));
  // Shipped by the real build too: an HTML file that names no bundle.
  writeFileSync(join(build, 'google0123.html'), 'google-site-verification: google0123.html');
  for (const name of NEW) writeFileSync(join(build, name), name);
  cpSync(build, server, { recursive: true });
  for (const name of OLD) writeFileSync(join(server, name), name);
  mkdirSync(join(server, 'api'));
  writeFileSync(join(server, 'api', 'ip.php'), '<?php');
  writeFileSync(join(server, '.htaccess'), 'RewriteEngine On');
  changeServer(server);
  writeFileSync(join(bin, 'lftp'), FAKE_LFTP);
  chmodSync(join(bin, 'lftp'), 0o755);
  return { base, build, server, bin, log: join(base, 'rm.log') };
}

function run(env, answer, extra = {}) {
  const result = spawnSync('bash', [CORE, env.build], {
    input: answer + '\n',
    encoding: 'utf8',
    env: {
      ...process.env,
      PATH: `${env.bin}:${dirname(process.execPath)}:/usr/bin:/bin`,
      TMPDIR: env.base,
      FAKE_SERVER: env.server,
      FAKE_LOG: env.log,
      DE_SFTP_HOST: 'host.example',
      DE_SFTP_USER: 'u1',
      LFTP_PASSWORD: 'secret',
      ...extra,
    },
  });
  const removed = existsSync(env.log) ? readFileSync(env.log, 'utf8').trim().split('\n').filter(Boolean) : [];
  return { ...result, removed };
}

test('removes exactly the old bundles and the retired IP endpoint after the typed word', () => {
  const env = setup();
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.removed.sort(), ['/website/api/ip.php', '/website/chunk-OLD2.js', '/website/main-OLD1.js']);
  for (const name of NEW) assert.ok(existsSync(join(env.server, name)), name);
  assert.ok(existsSync(join(env.server, '.htaccess')), 'files outside the pattern stay');
  assert.match(r.stdout, /Everything the site references is in place/);
});

test('deletes nothing without the exact confirmation word', () => {
  for (const answer of ['', 'ja', 'alte-bundles-loeschen ']) {
    const r = run(setup(), answer);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(r.removed, [], JSON.stringify(answer));
    assert.match(r.stdout, /Nothing deleted/);
  }
});

test('deletes nothing when the server serves another release', () => {
  const env = setup((server) => writeFileSync(join(server, 'index.html'), page('main-OLD1.js', 'styles-NEW3.css')));
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  assert.match(r.stderr, /another release/);
});

test('deletes nothing when the deploy of this build did not finish', () => {
  const env = setup((server) => rmSync(join(server, 'chunk-NEW2.js')));
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  assert.match(r.stderr, /missing bundles of this build/);
});

test('deletes nothing while an old page left on the server still loads an old bundle', () => {
  const env = setup((server) => {
    mkdirSync(join(server, 'alte-seite'));
    writeFileSync(join(server, 'alte-seite', 'index.html'), page('main-OLD1.js', 'styles-NEW3.css'));
  });
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  assert.match(r.stderr, /alte-seite\/index\.html still loads: main-OLD1\.js/);
});

test('reports when there is nothing to remove', () => {
  const env = setup((server) => {
    for (const name of OLD) rmSync(join(server, name));
    rmSync(join(server, 'api', 'ip.php'));
  });
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(r.removed, []);
  assert.match(r.stdout, /Nothing to remove/);
});

test('never puts the password on a command line', () => {
  const env = setup();
  run(env, 'alte-bundles-loeschen');
  const argv = readFileSync(env.log + '.argv', 'utf8');
  assert.ok(argv.length > 0);
  assert.doesNotMatch(argv, /secret/);
  assert.match(argv, /open --env-password -u u1 sftp:\/\/host\.example/);
});

test('deletes nothing when another release goes live between the answer and the removal', () => {
  const env = setup();
  const r = run(env, 'alte-bundles-loeschen', { FAKE_SWAP_AT: '3' });
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  assert.match(r.stderr, /different release went live meanwhile/);
});

test('fails loudly when the server kept the files although rm reported success', () => {
  const env = setup();
  const r = run(env, 'alte-bundles-loeschen', { FAKE_RM_NOOP: '1' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /Still there: main-OLD1\.js/);
  assert.match(r.stderr, /removal did not finish/);
});

test('deletes nothing when a page of this build is served in another version', () => {
  const env = setup((server) => writeFileSync(join(server, 'kunden', 'index.html'), page('main-NEW1.js', 'styles-NEW3.css')));
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  assert.match(r.stderr, /kunden\/index\.html on the server differs from this build/);
});

test('an old page that already points at a long gone file is reported, not blamed on the removal', () => {
  const env = setup((server) => {
    mkdirSync(join(server, 'uralt'));
    writeFileSync(join(server, 'uralt', 'index.html'), page('main-ANCIENT0.js', 'styles-ANCIENT0.css'));
  });
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /On the server but not in this build: uralt\/index\.html/);
  assert.match(r.stdout, /already name files that are not there[\s\S]*main-ANCIENT0\.js/);
  assert.equal(r.removed.length, 3);
});

test('a page that differs only in its hydration numbering counts as this build', () => {
  // The real prerender numbers ng-state differently from build to build (seen live 2026-12-19).
  const env = setup((server) => {
    const file = join(server, 'kunden', 'index.html');
    writeFileSync(file, readFileSync(file, 'utf8').replace('"t5"', '"t55"'));
  });
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.removed.length, 3);
});

test('stripping the hydration state never hides an extra script or a tag inside it', () => {
  // Same ng-state, but an old bundle right behind it: still refused.
  const extra = setup((server) => {
    const file = join(server, 'kunden', 'index.html');
    writeFileSync(file, readFileSync(file, 'utf8').replace('</script></body>', '</script><script src="main-OLD1.js"></script></body>'));
  });
  let r = run(extra, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
  // A tag inside the state block does not match the pattern, so the page is compared byte for byte.
  const tagged = setup((server) => {
    const file = join(server, 'kunden', 'index.html');
    writeFileSync(file, readFileSync(file, 'utf8').replace('"t5"', '"<b>"'));
  });
  r = run(tagged, 'alte-bundles-loeschen');
  assert.equal(r.status, 1);
  assert.deepEqual(r.removed, []);
});

test('the root document may differ in its hydration numbering too', () => {
  const env = setup((server) => {
    const file = join(server, 'index.html');
    writeFileSync(file, readFileSync(file, 'utf8').replace('"t5"', '"t99"'));
  });
  const r = run(env, 'alte-bundles-loeschen');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.removed.length, 3);
});
