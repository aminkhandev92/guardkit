# Configuration Reference

GuardKit configuration is a typed JavaScript or TypeScript object. Use `defineConfig()` for editor guidance, then call `validateConfig()` to check supported values at runtime.

```typescript
import { defineConfig, validateConfig } from "@aminkhan92/guardkit";

const config = defineConfig({
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
  security: {
    headers: true,
    cors: {
      origins: ["https://app.example.com"],
      credentials: true,
    },
    rateLimit: {
      maxRequests: 100,
      windowMs: 60_000,
    },
    maxBodyBytes: 1_048_576,
    ipRules: {
      allow: ["192.0.2.10"],
      deny: ["198.51.100.20"],
    },
  },
});

validateConfig(config);
```

## `defineConfig(config)`

Returns the configuration object unchanged and preserves its inferred TypeScript type. It does not apply settings to a server and does not perform runtime validation.

## `validateConfig(config)`

Checks supported rate limit values, body size limits, CORS origins, and IP address list entries. It returns the same configuration object when valid and throws a `TypeError` when a checked value is invalid.

## Top-level options

### `rateLimit`

Optional server-wide rate limit settings:

| Option        | Type             | Meaning                         |
| ------------- | ---------------- | ------------------------------- |
| `maxRequests` | positive integer | Maximum requests in one window  |
| `windowMs`    | positive integer | Window duration in milliseconds |

The root configuration helper stores this value; it does not install rate limiting by itself. For Express, configure the equivalent setting under `security.rateLimit` and pass `config.security` to `applySecurity()`.

## `security` options

These options are used by `applySecurity(app, config.security)` from `@aminkhan92/guardkit/security`.

| Option                  | Type             | Default and behavior                                                      |
| ----------------------- | ---------------- | ------------------------------------------------------------------------- |
| `headers`               | boolean          | Helmet headers are enabled unless set to `false`.                         |
| `cors.origins`          | string array     | Required when `cors` is provided; origins allowed by the CORS middleware. |
| `cors.credentials`      | boolean          | Defaults to `false`.                                                      |
| `rateLimit.maxRequests` | positive integer | Maximum requests per window across the configured Express app.            |
| `rateLimit.windowMs`    | positive integer | Rate limit window in milliseconds.                                        |
| `maxBodyBytes`          | positive integer | JSON body size limit in bytes; defaults to 1 MiB in the adapter.          |
| `ipRules.allow`         | string array     | If provided, only listed IP addresses are allowed.                        |
| `ipRules.deny`          | string array     | Listed IP addresses are rejected.                                         |

When an IP allow list and deny list are both set, denied addresses are rejected first. IP comparisons use the address reported by Express; configure proxy trust carefully when running behind a reverse proxy.

## Environment variables and secrets

Do not put passwords, JWT signing secrets, database credentials, or API keys in a committed configuration file. Read secret values from environment variables in the application and pass them to the feature that needs them.

```typescript
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is required.");
}
```

## Scope and current limits

- `defineConfig()` and `validateConfig()` are helpers; they do not automatically load a `guard.config.ts` file.
- Configuration is not automatically injected into Express. The application must call `applySecurity()`.
- Per-route rate limits and per-route upload rules are configured at the route middleware, not through a route map in the global config.
- Configuration types and behavior may change while GuardKit remains under development.
