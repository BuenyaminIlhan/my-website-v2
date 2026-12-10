import { createMemoryStorage, ensureStorage, isWorkingStorage } from './storage-fallback';

describe('storage fallback', () => {
  it('leaves an existing working storage alone', () => {
    const local = createMemoryStorage();
    const session = createMemoryStorage();
    const target = { localStorage: local, sessionStorage: session };
    expect(ensureStorage(target)).toEqual([]);
    expect(target.localStorage).toBe(local);
    expect(target.sessionStorage).toBe(session);
  });

  it('installs a working storage when it is missing', () => {
    const target: { localStorage?: Storage; sessionStorage?: Storage } = {};
    expect(ensureStorage(target)).toEqual(['localStorage', 'sessionStorage']);
    const local = target.localStorage as Storage;
    local.setItem('a', '1');
    expect(local.getItem('a')).toBe('1');
    expect(local.length).toBe(1);
    expect(local.key(0)).toBe('a');
    local.clear();
    expect(local.getItem('a')).toBeNull();
  });

  it('replaces a storage that throws, as Node 25+ without a storage file does', () => {
    const target = {};
    Object.defineProperty(target, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('localStorage is not available');
      },
    });
    expect(ensureStorage(target)).toContain('localStorage');
    expect(isWorkingStorage((target as { localStorage: Storage }).localStorage)).toBe(true);
  });

  it('prefers the jsdom window storage over a memory one', () => {
    const windowStorage = createMemoryStorage();
    const target = { window: { localStorage: windowStorage, sessionStorage: createMemoryStorage() } };
    ensureStorage(target);
    expect((target as unknown as { localStorage: Storage }).localStorage).toBe(windowStorage);
  });

  it('works for the real test globals', () => {
    expect(isWorkingStorage(localStorage)).toBe(true);
    expect(isWorkingStorage(sessionStorage)).toBe(true);
  });

  it('rejects things that are not storage', () => {
    expect(isWorkingStorage(undefined)).toBe(false);
    expect(isWorkingStorage({})).toBe(false);
  });
});
