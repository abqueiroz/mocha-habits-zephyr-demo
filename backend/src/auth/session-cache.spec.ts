import type { AuthUser } from './auth.types.js';
import { SessionCache } from './session-cache.js';

const user = (id: string) => ({ id }) as AuthUser;
const farFuture = new Date(Date.UTC(2100, 0, 1));

function put(cache: SessionCache, tokenHash: string, userId: string, expiresAt = farFuture) {
  cache.set(tokenHash, user(userId), expiresAt, cache.snapshot());
}

describe('SessionCache', () => {
  it('serves an entry until its TTL runs out', () => {
    let now = 0;
    const cache = new SessionCache(1_000, 10, () => now);
    put(cache, 'a', 'u1');

    now = 999;
    expect(cache.get('a')?.id).toBe('u1');
    now = 1_000;
    expect(cache.get('a')).toBeUndefined();
  });

  it('never outlives the session itself', () => {
    let now = 0;
    const cache = new SessionCache(1_000, 10, () => now);
    put(cache, 'a', 'u1', new Date(100));

    now = 100;
    expect(cache.get('a')).toBeUndefined();
  });

  it('drops the oldest entry when full', () => {
    const cache = new SessionCache(1_000, 2, () => 0);
    put(cache, 'a', 'u1');
    put(cache, 'b', 'u2');
    put(cache, 'c', 'u3');

    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')?.id).toBe('u2');
    expect(cache.get('c')?.id).toBe('u3');
  });

  it('evicts one token, or every token of a user', () => {
    const cache = new SessionCache(1_000, 10, () => 0);
    put(cache, 'a', 'u1');
    put(cache, 'b', 'u1');
    put(cache, 'c', 'u2');

    cache.delete('c');
    expect(cache.get('c')).toBeUndefined();

    cache.deleteUser('u1');
    expect(cache.get('a')).toBeUndefined();
    expect(cache.get('b')).toBeUndefined();
  });

  it('does not cache a lookup that started before an eviction', () => {
    const cache = new SessionCache(1_000, 10, () => 0);
    const snapshot = cache.snapshot();
    // A password reset ends the sessions while the lookup is in flight.
    cache.deleteUser('u1');
    cache.set('a', user('u1'), farFuture, snapshot);

    expect(cache.get('a')).toBeUndefined();
  });
});
