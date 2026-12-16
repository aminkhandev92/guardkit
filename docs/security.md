# Security Reference

GuardKit's Express security setup is imported from `@aminkhan92/guardkit/security`:

```typescript
import express from "express";
import { defineConfig, validateConfig } from "@aminkhan92/guardkit";
import { applySecurity } from "@aminkhan92/guardkit/security";

const app = express();

const config = defineConfig({
  security: {
    headers: true,
    cors: { origins: ["https://app.example.com"] },
    rateLimit: { maxRequests: 100, windowMs: 60_000 },
    maxBodyBytes: 1_048_576,
    ipRules: { deny: ["198.51.100.20"] },
  },
});

validateConfig(config);
applySecurity(app, config.security);
```

Call `applySecurity()` before your routes. It installs the following middleware in order:

1. Helmet security headers, unless `headers` is `false`.
2. CORS when `cors` settings are provided.
3. IP allow and deny rules when provided.
4. A global rate limiter when configured.
5. JSON body parsing with a size limit.

## Options

### Headers

Headers are enabled by default. Set `headers: false` to disable Helmet.

### CORS

```typescript
cors: {
  origins: ["https://app.example.com"],
  credentials: true
}
```

`origins` lists browser origins allowed by the CORS middleware. `credentials` defaults to `false`. Choose explicit origins for your app. Browsers enforce CORS; Postman and other server-side clients do not.

### Rate limiting

```typescript
rateLimit: {
  maxRequests: 100,
  windowMs: 60_000
}
```

This applies one server-wide rate limit to requests passing through the configured Express app. The current adapter uses the rate limiter's default in-memory store, which is local to a single process. For multiple server instances, configure a shared store in a future adapter extension or application middleware.

### JSON request size

```typescript
maxBodyBytes: 1_048_576;
```

The value is bytes. The adapter defaults to 1 MiB when omitted. `applySecurity()` installs `express.json()`, so configure it before routes and do not put another JSON parser ahead of it if you rely on this limit.

This limit applies to JSON request bodies. Multipart upload limits are configured separately with the upload middleware.

### IP allow and deny rules

```typescript
ipRules: {
  allow: ["192.0.2.10"],
  deny: ["198.51.100.20"]
}
```

If `allow` is supplied, only listed addresses pass. Denied addresses are rejected even if also listed in `allow`. When IP rules are active and Express does not provide a request IP, the request is rejected.

When the app runs behind a reverse proxy, configure Express `trust proxy` carefully. Incorrect proxy trust settings can cause Express to report an untrusted client address.

## Secrets

GuardKit security configuration should not contain secret values. Read JWT secrets and other credentials from environment variables or a secret manager, and keep them out of source control and logs.

## Current limits

- The configured rate limiter uses an in-memory store by default; limits are not shared across processes.
- IP matching is exact string matching. CIDR ranges are not currently supported.
- Upload MIME checks compare the client-reported MIME type; they do not inspect file signatures.
- These helpers provide common controls, not a complete security review or a substitute for application-specific authorization and deployment configuration.
