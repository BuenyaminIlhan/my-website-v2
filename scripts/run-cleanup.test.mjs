import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { createCleanup, installSignalHandlers, onceAsync, stopProcess } from './lib/run-cleanup.mjs';

const tick = () => new Promise((resolve) => setImmediate(resolve));

test('the clean-up runs its steps once, last registered first, also when called twice', async () => {
  const log = [];
  const cleanup = createCleanup();
  cleanup.add(() => log.push('server'));
  cleanup.add(async () => { await tick(); log.push('browser'); });
  await Promise.all([cleanup.run(), cleanup.run()]);
  await cleanup.run();
  assert.deepEqual(log, ['browser', 'server']);
});

test('a failing step does not keep the others from running', async () => {
  const log = [];
  const cleanup = createCleanup();
  cleanup.add(() => log.push('folder'));
  cleanup.add(() => { throw new Error('boom'); });
  await cleanup.run();
  assert.deepEqual(log, ['folder']);
});

test('onceAsync calls the function once', async () => {
  let n = 0;
  const f = onceAsync(async () => { n++; });
  await f();
  await f();
  assert.equal(n, 1);
});

test('SIGINT cleans up once and exits 130, SIGTERM exits 143', async () => {
  for (const [signal, code] of [['SIGINT', 130], ['SIGTERM', 143]]) {
    const proc = new EventEmitter();
    const exits = [];
    let cleaned = 0;
    const cleanup = createCleanup();
    cleanup.add(() => { cleaned++; });
    installSignalHandlers(cleanup, { proc, exit: (c) => exits.push(c) });
    proc.emit(signal);
    proc.emit(signal);
    await tick();
    await tick();
    assert.equal(cleaned, 1);
    assert.deepEqual(exits.slice(0, 1), [code]);
  }
});

test('the handlers can be removed again', () => {
  const proc = new EventEmitter();
  const off = installSignalHandlers(createCleanup(), { proc, exit: () => {} });
  assert.equal(proc.listenerCount('SIGINT'), 1);
  off();
  assert.equal(proc.listenerCount('SIGINT'), 0);
});

/* A fake process: alive until it received the signal that ends it. */
function fakeChild(endsOn) {
  const state = { alive: true, signals: [] };
  return {
    state,
    signal: (_child, name) => { state.signals.push(name); if (name === endsOn) state.alive = false; },
    alive: () => state.alive,
  };
}

/* One that needs time to end after SIGTERM: gone after `polls` waits. */
function slowChild(polls) {
  const fake = fakeChild(null);
  let waits = 0;
  fake.wait = async () => { if (++waits === polls) fake.state.alive = false; };
  fake.waits = () => waits;
  return fake;
}

test('stopProcess waits until the process is gone before it returns', async () => {
  const fake = slowChild(3);
  await stopProcess({}, { signal: fake.signal, alive: fake.alive, wait: fake.wait, timeoutMs: 1000, pollMs: 50 });
  assert.deepEqual(fake.state.signals, ['SIGTERM']);
  assert.equal(fake.waits(), 3);
  assert.equal(fake.state.alive, false);
});

test('stopProcess kills by SIGKILL when SIGTERM is not enough', async () => {
  const fake = fakeChild('SIGKILL');
  await stopProcess({}, { signal: fake.signal, alive: fake.alive, wait: async () => {}, timeoutMs: 200, pollMs: 50 });
  assert.deepEqual(fake.state.signals, ['SIGTERM', 'SIGKILL']);
});

test('stopProcess leaves a process that is already gone alone', async () => {
  const fake = fakeChild('SIGTERM');
  fake.state.alive = false;
  await stopProcess({}, { signal: fake.signal, alive: fake.alive, wait: async () => {} });
  assert.deepEqual(fake.state.signals, []);
});

test('the folder goes only after the process ended (as the browser modules order it)', async () => {
  const log = [];
  const fake = slowChild(2);
  const wait = async () => { log.push('waiting'); await fake.wait(); };
  const cleanup = createCleanup();
  cleanup.add(() => log.push('remove folder'));
  cleanup.add(() => stopProcess({}, { signal: fake.signal, alive: fake.alive, wait }));
  await cleanup.run();
  assert.deepEqual(log, ['waiting', 'waiting', 'remove folder']);
});
