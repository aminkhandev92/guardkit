import type { RequestHandler } from "express";
import compression from "compression";

export interface CompressionOptions {
  /** Responses smaller than this size are not compressed. Defaults to 1 KiB. */
  thresholdBytes?: number;

  /** Compression level from 0 (off) to 9 (smallest output). */
  level?: number;
}

/**
 * Creates Express response compression middleware.
 */
export function compressResponses(
  options: CompressionOptions = {},
): RequestHandler {
  const thresholdBytes = options.thresholdBytes ?? 1024;

  if (!Number.isInteger(thresholdBytes) || thresholdBytes < 0) {
    throw new RangeError("thresholdBytes must be a non-negative integer.");
  }

  if (
    options.level !== undefined &&
    (!Number.isInteger(options.level) || options.level < 0 || options.level > 9)
  ) {
    throw new RangeError("level must be an integer from 0 to 9.");
  }

  return compression({
    threshold: thresholdBytes,
    ...(options.level === undefined ? {} : { level: options.level }),
  });
}
