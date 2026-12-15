import type { GuardKitConfig } from "./types.js";

/**
 * Defines a GuardKit configuration with TypeScript autocomplete.
 *
 * @example
 * export default defineConfig({
 *   rateLimit: {
 *     maxRequests: 100,
 *     windowMs: 60_000
 *   }
 * });
 */
export function defineConfig<T extends GuardKitConfig>(config: T): T {
  return config;
}
