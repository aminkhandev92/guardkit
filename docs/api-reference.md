# API Reference

This page summarizes GuardKit's current public entry points. GuardKit is under development, so names and behavior may change before a stable release.

## Package entry points

| Import path                     | Purpose                                                                                                            |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `@aminkhan92/guardkit`          | Core utilities, configuration, validation, errors, auth helpers, uploads config, logging, and performance helpers. |
| `@aminkhan92/guardkit/express`  | Express validation, authentication and authorization, upload, cache header, and compression middleware.            |
| `@aminkhan92/guardkit/security` | Express server security setup.                                                                                     |

## Core package: `@aminkhan92/guardkit`

### Version

- `GUARDKIT_VERSION`: package version string.

### Configuration

- `defineConfig(config)`: preserves and returns a typed configuration object.
- `validateConfig(config)`: checks supported runtime configuration values and returns the input when valid.
- Types: `GuardKitConfig`, `RateLimitConfig`, `SecurityConfig`, `CorsConfig`, `IpRulesConfig`.

### Utilities

- Objects: `isPlainObject`, `pick`, `omit`.
- Strings: `capitalize`, `slugify`, `truncate`.
- Numbers: `clamp`, `toNumber`.
- Arrays: `unique`, `chunk`.
- Async: `sleep`, `withTimeout`.

### Validation

- `validate(schema, input)`: checks an object against a GuardKit field schema.
- Types: `FieldType`, `FieldSchema`, `ObjectSchema`, `ValidationIssue`, `ValidationResult`.

See [Validation Reference](./validation.md) for supported rules and limits.

### Errors and responses

- `HttpError`: error carrying an HTTP status code and stable code.
- `NotFoundError`: HTTP 404 error.
- `successResponse(data, message?)`: builds a success response body.
- `errorResponse(code, message, issues?)`: builds an error response body.

### Authentication helpers

- `hashPassword(password)` and `verifyPassword(password, storedHash)`.
- `createToken(options)` and `verifyToken(token, secret, options?)`.
- `defineRoles(roles)` and `definePermissions(permissions)`.
- `hasRole(userRoles, requiredRoles)` returns true when any required role matches.
- `hasPermissions(userPermissions, requiredPermissions)` returns true when every required permission matches.
- Type: `AuthContext`, `CreateTokenOptions`.

See [Authentication and Authorization](./authentication.md) for examples and safety notes.

### Upload configuration

- `validateUploadConfig(config)` validates upload limits and MIME type settings.
- Type: `UploadConfig`.

### Logging

Keep secrets and tokens out of the log message text. Redaction applies to structured field names and does not scan messages.

- `createLogger(options?)`: creates a JSON console logger with levels and redaction.
- `redactFields(fields, extraKeys?)`: returns a redacted copy of structured fields.
- Types: `Logger`, `LoggerOptions`, `LogFields`, `LogLevel`.

### Performance helpers

- `createMemoryCache<T>(options?)`: creates a process-local TTL and bounded cache.
- `getPagination(page, limit, totalItems)`: calculates page metadata and offset.
- `createCacheControlHeader(options)`: builds a Cache-Control header value.
- Types: `MemoryCache`, `MemoryCacheOptions`, `Pagination`, `CacheHeaderOptions`.

## Express package: `@aminkhan92/guardkit/express`

- `validateBody(schema)`: validates an Express JSON body and replaces it with the validated copy.
- `authenticateBearerToken(options)`: verifies a Bearer JWT and populates `req.auth`.
- `requireAuth`: rejects requests without `req.auth`.
- `requireRole(...roles)`: permits access when any listed role is present.
- `requirePermissions(...permissions)`: permits access when every listed permission is present.
- `createUploadMiddleware(config, storage, mode?)`: creates Multer upload middleware.
- `cacheControl(options)`: sets a Cache-Control response header.
- `compressResponses(options?)`: creates response compression middleware.
- Types: `BearerTokenOptions`, `UploadMode`, `CompressionOptions`.

See [Express Integration](./express.md) and [File Uploads](./uploads.md).

## Security package: `@aminkhan92/guardkit/security`

- `applySecurity(app, config?)`: installs Helmet headers, optional CORS, IP rules, rate limiting, and JSON parsing.
- Types: `SecurityConfig`, `CorsConfig`, `IpRulesConfig`.

See [Security Reference](./security.md) for configuration behavior and limits.

## Current release status

GuardKit is not published to npm and is not ready for production use. Consult the linked guides for limitations, especially around validation, JWT/session features, upload inspection, in-memory storage, and deployment-specific security settings.
