import type { RateLimitConfig } from "../config/types.js";

/**
 * CORS settings for browser clients.
 */
export interface CorsConfig {
  /** Origins allowed to make browser requests. */
  origins: readonly string[];

  /** Whether browser clients may send credentials. */
  credentials?: boolean;
}

/**
 * Optional client IP restrictions.
 */
export interface IpRulesConfig {
  /** If provided, only these IP addresses are accepted. */
  allow?: readonly string[];

  /** These IP addresses are rejected. */
  deny?: readonly string[];
}

/**
 * Security settings supported by GuardKit's Express adapter.
 */
export interface SecurityConfig {
  /** Enable Helmet's standard security headers. Defaults to enabled in the adapter. */
  headers?: boolean;

  /** Browser cross-origin request settings. */
  cors?: CorsConfig;

  /** Server-wide request rate limit. */
  rateLimit?: RateLimitConfig;

  /** Maximum JSON request body size in bytes. */
  maxBodyBytes?: number;

  /** Optional client IP allow and deny rules. */
  ipRules?: IpRulesConfig;
}
