import type { AuthUser } from './auth.types.js';

/** How long a looked-up session is trusted before the database is asked again. */
export const SESSION_CACHE_TTL_MS = 30_000;
export const SESSION_CACHE_MAX_ENTRIES = 1_000;

interface Entry {
  user: AuthUser;
  /** The earlier of the cache TTL and the session's own expiry. */
  validUntil: number;
}

/**
 * Sessions the guard looked up recently, by token hash, so a burst of requests
 * from one screen costs one query instead of one each. In memory: the API runs
 * as a single instance. Whatever ends a session or changes the user row the
 * services read (logout, password reset, name, timezone) evicts it here.
 */
export class SessionCache {
  private readonly entries = new Map<string, Entry>();
  /** Bumped by every eviction: a lookup that started before one isn't cached. */
  private generation = 0;

  constructor(
    private readonly ttlMs = SESSION_CACHE_TTL_MS,
    private readonly maxEntries = SESSION_CACHE_MAX_ENTRIES,
    private readonly now: () => number = Date.now,
  ) {}

  get(tokenHash: string): AuthUser | undefined {
    const entry = this.entries.get(tokenHash);
    if (!entry) return undefined;
    if (entry.validUntil <= this.now()) {
      this.entries.delete(tokenHash);
      return undefined;
    }
    return entry.user;
  }

  /** Taken before a database lookup and handed back to `set`. */
  snapshot() {
    return this.generation;
  }

  /**
   * Skipped when anything was evicted since `snapshot`: the row read may be
   * from before a logout, password reset or account change.
   */
  set(tokenHash: string, user: AuthUser, sessionExpiresAt: Date, snapshot: number) {
    if (snapshot !== this.generation) return;
    const validUntil = Math.min(this.now() + this.ttlMs, sessionExpiresAt.getTime());
    this.entries.delete(tokenHash);
    // A Map keeps insertion order: the first key is the oldest entry.
    if (this.entries.size >= this.maxEntries) {
      const oldest = this.entries.keys().next().value;
      if (oldest !== undefined) this.entries.delete(oldest);
    }
    this.entries.set(tokenHash, { user, validUntil });
  }

  delete(tokenHash: string) {
    this.generation += 1;
    this.entries.delete(tokenHash);
  }

  /** Every cached session of one person. */
  deleteUser(userId: string) {
    this.generation += 1;
    for (const [tokenHash, entry] of this.entries) {
      if (entry.user.id === userId) this.entries.delete(tokenHash);
    }
  }
}
