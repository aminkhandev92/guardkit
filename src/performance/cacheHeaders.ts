export interface CacheHeaderOptions {
  maxAgeSeconds: number;
  visibility?: "public" | "private";
  immutable?: boolean;
}

/**
 * Builds a Cache-Control header value.
 */
export function createCacheControlHeader(options: CacheHeaderOptions): string {
  if (!Number.isInteger(options.maxAgeSeconds) || options.maxAgeSeconds < 0) {
    throw new RangeError("maxAgeSeconds must be a non-negative integer.");
  }

  const directives = [
    options.visibility ?? "private",
    `max-age=${options.maxAgeSeconds}`,
  ];

  if (options.immutable) {
    directives.push("immutable");
  }

  return directives.join(", ");
}
