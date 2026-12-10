/**
 * One clean-up per run. Browsers, drivers, servers and scratch folders register
 * a step here; the step list runs once, last registered first, whether the run
 * ends normally (`finally`) or by SIGINT/SIGTERM. Calling it twice is safe: the
 * second call returns the first one's promise.
 */

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Runs `fn` at most once; every caller gets the same promise. */
export function onceAsync(fn) {
  let promise = null;
  return () => (promise ??= Promise.resolve().then(fn));
}

export function createCleanup() {
  const steps = [];
  const run = onceAsync(async () => {
    for (const step of steps.reverse()) {
      try {
        await step();
      } catch {
        /* one failing step must not keep the others from running */
      }
    }
  });
  return { add: (step) => { steps.push(step); }, run };
}

export const guardCleanup = createCleanup();

const SIGNAL_EXIT = { SIGINT: 130, SIGTERM: 143 };

/**
 * Cleans up on SIGINT / SIGTERM, then exits with 130 / 143. A second signal while
 * the clean-up is running ends the process at once. Returns a function that
 * removes the handlers again.
 */
export function installSignalHandlers(cleanup, { proc = process, exit = (code) => process.exit(code) } = {}) {
  let signalled = false;
  const handlers = Object.entries(SIGNAL_EXIT).map(([signal, code]) => {
    const handler = () => {
      if (signalled) return exit(code);
      signalled = true;
      cleanup.run().finally(() => exit(code));
    };
    proc.on(signal, handler);
    return [signal, handler];
  });
  return () => { for (const [signal, handler] of handlers) proc.off(signal, handler); };
}

/* A child started with `detached` leads its own process group, so a signal to
   -pid reaches the driver and the browser it started, and nothing else. */
export const GROUP = process.platform !== 'win32';

/** Sends `signal` to the child's group (or to the child alone where there are no groups). */
export function sendSignal(child, signal) {
  try {
    if (GROUP && child.pid) process.kill(-child.pid, signal);
    else child.kill(signal);
  } catch {
    /* already gone */
  }
}

/** Whether anything of the child's group (or the child itself) still runs. */
export function isAlive(child) {
  if (GROUP && child.pid) {
    try {
      process.kill(-child.pid, 0);
      return true;
    } catch {
      return false;
    }
  }
  return child.exitCode === null && child.signalCode === null;
}

/**
 * Ends a child and what it started, and returns when they are gone: SIGTERM,
 * wait up to `timeoutMs`, then SIGKILL by the child's own pid, wait again. The
 * folder a process uses is removed only after this, never while it still runs.
 */
export async function stopProcess(child, { timeoutMs = 5000, signal = sendSignal, alive = isAlive, pollMs = 50, wait = sleep } = {}) {
  const waitGone = async (limit) => {
    for (let waited = 0; alive(child) && waited < limit; waited += pollMs) await wait(pollMs);
    return !alive(child);
  };
  if (!alive(child)) return;
  signal(child, 'SIGTERM');
  if (await waitGone(timeoutMs)) return;
  signal(child, 'SIGKILL');
  await waitGone(2000);
}
