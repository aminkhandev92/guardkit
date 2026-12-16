import { describe, expect, it } from "vitest";
import { createCacheControlHeader } from "./cacheHeaders.js";
import { createMemoryCache } from "./memoryCache.js";
import { getPagination } from "./pagination.js";

describe("performance helpers", () => {
  it("stores values, expires entries, and evicts the least recently used entry", () => {
    const cache = createMemoryCache<string>({
      maxEntries: 2,
    });

    cache.set("first", "one");
    cache.set("second", "two");
    expect(cache.get("first")).toBe("one");

    cache.set("third", "three");

    expect(cache.has("first")).toBe(true);
    expect(cache.has("second")).toBe(false);
    expect(cache.get("third")).toBe("three");

    cache.set("expired", "value", 0);
    expect(cache.get("expired")).toBeUndefined();
  });

  it("calculates paging offset and navigation metadata", () => {
    expect(getPagination(2, 10, 45)).toEqual({
      page: 2,
      limit: 10,
      offset: 10,
      totalItems: 45,
      totalPages: 5,
      hasPreviousPage: true,
      hasNextPage: true,
    });
  });

  it("builds cache-control headers with the requested visibility", () => {
    expect(
      createCacheControlHeader({
        visibility: "public",
        maxAgeSeconds: 60,
        immutable: true,
      }),
    ).toBe("public, max-age=60, immutable");
  });

  it("rejects invalid pagination and cache header values", () => {
    expect(() => getPagination(0, 10, 20)).toThrow(
      "page must be a positive integer.",
    );

    expect(() => createCacheControlHeader({ maxAgeSeconds: -1 })).toThrow(
      "maxAgeSeconds must be a non-negative integer.",
    );
  });
});
