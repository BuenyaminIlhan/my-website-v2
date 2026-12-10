/**
 * Test setup: guarantees a working `localStorage` and `sessionStorage`.
 *
 * Node 25+ ships its own experimental web storage globals. Without
 * `--localstorage-file` they are unusable (`typeof localStorage` is "undefined") and
 * they shadow the jsdom ones, so every `localStorage.clear()` in the specs throws.
 * Node 22 has no such global, so there this file changes nothing.
 *
 * Storage that already works is never replaced. Only a missing or broken one is
 * replaced by the jsdom window's storage, or by a small in-memory one.
 */
type StorageName = 'localStorage' | 'sessionStorage';

const NAMES: readonly StorageName[] = ['localStorage', 'sessionStorage'];

/** In-memory Storage, the last resort when not even jsdom offers one. */
export function createMemoryStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() {
      return data.size;
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(String(key)) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => void data.delete(String(key)),
    setItem: (key: string, value: string) => void data.set(String(key), String(value)),
  };
}

/** True when reading, writing and removing a value works. Never throws. */
export function isWorkingStorage(candidate: unknown): boolean {
  try {
    const storage = candidate as Storage | undefined;
    if (!storage || typeof storage.setItem !== 'function') return false;
    storage.setItem('__storage_probe__', '1');
    const ok = storage.getItem('__storage_probe__') === '1';
    storage.removeItem('__storage_probe__');
    return ok && typeof storage.clear === 'function';
  } catch {
    return false;
  }
}

function read(target: object, name: string): unknown {
  try {
    return (target as Record<string, unknown>)[name];
  } catch {
    return undefined;
  }
}

/** Replaces a missing or broken storage on `target`; leaves a working one alone. */
export function ensureStorage(target: object = globalThis): StorageName[] {
  const replaced: StorageName[] = [];
  const view = read(target, 'window') as object | undefined;
  for (const name of NAMES) {
    if (isWorkingStorage(read(target, name))) continue;
    const fromWindow = view && view !== target ? read(view, name) : undefined;
    const value = isWorkingStorage(fromWindow) ? fromWindow : createMemoryStorage();
    Object.defineProperty(target, name, { value, configurable: true, writable: true });
    replaced.push(name);
  }
  return replaced;
}
