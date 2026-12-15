import type { GuardKitConfig } from "./types.js";

/**
 * Checks GuardKit configuration values at runtime.
 * Throws a clear error when a setting is invalid.
 */
export function validateConfig(config: GuardKitConfig): GuardKitConfig {
  if (config.rateLimit) {
    const { maxRequests, windowMs } = config.rateLimit;

    if (!Number.isInteger(maxRequests) || maxRequests < 1) {
      throw new TypeError(
        "GuardKit config: rateLimit.maxRequests must be a positive integer.",
      );
    }

    if (!Number.isInteger(windowMs) || windowMs < 1) {
      throw new TypeError(
        "GuardKit config: rateLimit.windowMs must be a positive integer.",
      );
    }
  }

  return config;
}
