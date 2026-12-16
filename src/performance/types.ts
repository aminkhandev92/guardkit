export interface MemoryCacheOptions {
  /** Maximum entries before the oldest entry is evicted. Defaults to 500. */
  maxEntries?: number;

  /** Default time to live for entries, in milliseconds. */
  defaultTtlMs?: number;
}

export interface MemoryCache<T> {
  get(key: string): T | undefined;
  set(key: string, value: T, ttlMs?: number): void;
  has(key: string): boolean;
  delete(key: string): boolean;
  clear(): void;
  readonly size: number;
}
