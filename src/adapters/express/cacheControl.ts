import type { RequestHandler } from "express";
import { createCacheControlHeader } from "../../performance/cacheHeaders.js";
import type { CacheHeaderOptions } from "../../performance/cacheHeaders.js";

/**
 * Sets a Cache-Control header on responses handled after this middleware.
 */
export function cacheControl(options: CacheHeaderOptions): RequestHandler {
  const headerValue = createCacheControlHeader(options);

  return (_req, res, next) => {
    res.setHeader("Cache-Control", headerValue);
    next();
  };
}
