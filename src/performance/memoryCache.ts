import type { MemoryCache, MemoryCacheOptions } from "./types.js";

interface CacheEntry<T> {
  value: T;
  expiresAt: number | undefined;
}

/**
 * Creates a process-local cache with TTL expiry and oldest-entry eviction.
 */
export function createMemoryCache<T>(
  options: MemoryCacheOptions = {},
): MemoryCache<T> {
  const maxEntries = options.maxEntries ?? 500;
  const defaultTtlMs = options.defaultTtlMs;

  if (!Number.isInteger(maxEntries) || maxEntries < 1) {
    throw new RangeError("maxEntries must be a positive integer.");
  }

  if (
    defaultTtlMs !== undefined &&
    (!Number.isFinite(defaultTtlMs) || defaultTtlMs < 0)
  ) {
    throw new RangeError("defaultTtlMs must be a non-negative number.");
  }

  const entries = new Map<string, CacheEntry<T>>();

  const isExpired = (entry: CacheEntry<T>): boolean =>
    entry.expiresAt !== undefined && entry.expiresAt <= Date.now();

  const removeExpired = (): void => {
    for (const [key, entry] of entries) {
      if (isExpired(entry)) {
        entries.delete(key);
      }
    }
  };

  return {
    get(key) {
      const entry = entries.get(key);

      if (!entry) {
        return undefined;
      }

      if (isExpired(entry)) {
        entries.delete(key);
        return undefined;
      }

      // Refresh insertion order so the least recently used entry is first.
      entries.delete(key);
      entries.set(key, entry);

      return entry.value;
    },

    set(key, value, ttlMs = defaultTtlMs) {
      if (ttlMs !== undefined && (!Number.isFinite(ttlMs) || ttlMs < 0)) {
        throw new RangeError("ttlMs must be a non-negative number.");
      }

      removeExpired();
      entries.delete(key);

      const expiresAt = ttlMs === undefined ? undefined : Date.now() + ttlMs;

      entries.set(key, { value, expiresAt });

      while (entries.size > maxEntries) {
        const oldestKey = entries.keys().next().value;

        if (oldestKey === undefined) {
          break;
        }

        entries.delete(oldestKey);
      }
    },

    has(key) {
      const entry = entries.get(key);

      if (!entry) {
        return false;
      }

      if (isExpired(entry)) {
        entries.delete(key);
        return false;
      }

      return true;
    },

    delete(key) {
      return entries.delete(key);
    },

    clear() {
      entries.clear();
    },

    get size() {
      removeExpired();
      return entries.size;
    },
  };
}
