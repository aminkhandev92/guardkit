import type { GuardKitConfig, RateLimitConfig } from "./types.js";

function validateRateLimit(rateLimit: RateLimitConfig, path: string): void {
  if (!Number.isInteger(rateLimit.maxRequests) || rateLimit.maxRequests < 1) {
    throw new TypeError(
      `GuardKit config: ${path}.maxRequests must be a positive integer.`,
    );
  }

  if (!Number.isInteger(rateLimit.windowMs) || rateLimit.windowMs < 1) {
    throw new TypeError(
      `GuardKit config: ${path}.windowMs must be a positive integer.`,
    );
  }
}

/**
 * Checks GuardKit configuration values at runtime.
 * Throws a clear error when a setting is invalid.
 */
export function validateConfig(config: GuardKitConfig): GuardKitConfig {
  if (config.rateLimit) {
    validateRateLimit(config.rateLimit, "rateLimit");
  }

  const security = config.security;

  if (security?.rateLimit) {
    validateRateLimit(security.rateLimit, "security.rateLimit");
  }

  if (
    security?.maxBodyBytes !== undefined &&
    (!Number.isInteger(security.maxBodyBytes) || security.maxBodyBytes < 1)
  ) {
    throw new TypeError(
      "GuardKit config: security.maxBodyBytes must be a positive integer.",
    );
  }

  if (
    security?.cors?.origins.some(
      (origin) => typeof origin !== "string" || origin.trim() === "",
    )
  ) {
    throw new TypeError(
      "GuardKit config: security.cors.origins must contain non-empty strings.",
    );
  }

  for (const [name, addresses] of [
    ["allow", security?.ipRules?.allow],
    ["deny", security?.ipRules?.deny],
  ] as const) {
    if (
      addresses?.some(
        (address) => typeof address !== "string" || address.trim() === "",
      )
    ) {
      throw new TypeError(
        `GuardKit config: security.ipRules.${name} must contain non-empty strings.`,
      );
    }
  }

  return config;
}
