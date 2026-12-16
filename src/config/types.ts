import type { SecurityConfig } from "../security/types.js";
/**
 * Server-wide request limit settings.
 */
export interface RateLimitConfig {
  /** Maximum requests allowed during the window. */
  maxRequests: number;

  /** Window length in milliseconds. */
  windowMs: number;
}

/**
 * GuardKit application configuration.
 */
export interface GuardKitConfig {
  /** Optional server-wide rate limit. */
  rateLimit?: RateLimitConfig;
  /** Security settings used by framework adapters. */
  security?: SecurityConfig;
}
