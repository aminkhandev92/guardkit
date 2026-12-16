# Express Integration

GuardKit keeps Express-specific helpers in the `@aminkhan92/guardkit/express` entry point. Server security setup is available from `@aminkhan92/guardkit/security`.

Install Express and the packages required by the features you use. GuardKit’s Express and security adapters declare their integration packages as peer dependencies.

## Basic setup

```typescript
import express from "express";
import {
  defineConfig,
  validateConfig,
  successResponse,
} from "@aminkhan92/guardkit";
import { applySecurity } from "@aminkhan92/guardkit/security";
import { compressResponses } from "@aminkhan92/guardkit/express";

const app = express();

const config = defineConfig({
  security: {
    headers: true,
    cors: {
      origins: ["http://localhost:3000"],
    },
    rateLimit: {
      maxRequests: 100,
      windowMs: 60_000,
    },
    maxBodyBytes: 1_048_576,
  },
});

validateConfig(config);

applySecurity(app, config.security);
app.use(compressResponses());

app.get("/health", (_req, res) => {
  res.json(successResponse({ status: "ok" }));
});

app.listen(3000, () => {
  console.log("Server listening at http://localhost:3000");
});
```

Call `applySecurity()` before registering routes. It installs Helmet headers, optional CORS, optional IP rules, optional global rate limiting, and JSON parsing with the configured body size limit. It uses a default JSON body limit of 1 MiB when `maxBodyBytes` is not supplied.

Compression is optional. Register `compressResponses()` before routes so it can compress eligible responses.

## Validate request bodies

```typescript
import { validateBody } from "@aminkhan92/guardkit/express";

const userSchema = {
  firstName: {
    type: "firstName",
    required: true,
    min: 2,
    max: 30,
    trim: true,
  },
  email: {
    type: "email",
    required: true,
    trim: true,
  },
} as const;

app.post("/users", validateBody(userSchema), (req, res) => {
  res.status(201).json(successResponse(req.body));
});
```

Invalid bodies receive a 400 JSON response. The validation engine currently supports flat object schemas and basic field rules.

## Authenticate with a Bearer token

Use `createToken()` when issuing a token after your application has authenticated a user. Keep the signing secret in an environment variable.

```typescript
import { createToken } from "@aminkhan92/guardkit";

const token = await createToken({
  subject: user.id,
  secret: process.env.JWT_SECRET!,
  expiresInSeconds: 15 * 60,
  roles: user.roles,
  permissions: user.permissions,
});
```

Verify incoming tokens with the Express middleware:

```typescript
import {
  authenticateBearerToken,
  requireRole,
} from "@aminkhan92/guardkit/express";

app.get(
  "/admin",
  authenticateBearerToken({
    secret: () => {
      const secret = process.env.JWT_SECRET;

      if (!secret) {
        throw new Error("JWT_SECRET is required.");
      }

      return secret;
    },
  }),
  requireRole("admin"),
  (_req, res) => {
    res.json(successResponse({ message: "Admin access granted." }));
  },
);
```

The middleware verifies the signature and expiration, then populates `req.auth` from the token’s `sub`, `roles`, and optional `permissions` claims. Missing or invalid credentials return 401. A valid identity without the required role returns 403.

GuardKit’s token helper currently signs HS256 tokens using a shared secret. Use a strong secret stored outside source control.

## Configure file uploads

Choose a Multer storage engine in your application. This example stores small files in memory:

```typescript
import multer from "multer";
import { createUploadMiddleware } from "@aminkhan92/guardkit/express";

const imageUpload = createUploadMiddleware(
  {
    fieldName: "file",
    maxFileSizeBytes: 5 * 1024 * 1024,
    maxFiles: 1,
    allowedMimeTypes: ["image/jpeg", "image/png"],
  },
  multer.memoryStorage(),
);

app.post("/uploads", imageUpload, (req, res) => {
  const file = req.file;

  res.status(201).json(
    successResponse({
      originalName: file?.originalname,
      mimeType: file?.mimetype,
      sizeBytes: file?.size,
    }),
  );
});
```

For this route, send a `multipart/form-data` request with a file field named `file`. GuardKit enforces the configured size and count limits and checks the MIME type reported by the request. That MIME value can be spoofed; it does not verify the file’s actual contents. Choose storage appropriate for your application and avoid keeping large uploads in memory.

## Set response cache headers

```typescript
import { cacheControl } from "@aminkhan92/guardkit/express";

app.get(
  "/public-info",
  cacheControl({
    visibility: "public",
    maxAgeSeconds: 60,
  }),
  (_req, res) => {
    res.json(successResponse({ message: "This response can be cached." }));
  },
);
```

Use `visibility: "private"` for user-specific responses. The cache header helper sets response headers; it does not cache response bodies.

## Error handling

GuardKit provides `HttpError`, `NotFoundError`, `errorResponse()`, and `successResponse()` helpers. A framework-wide Express error handler is not included yet, so applications should add their own final error middleware.

## Notes

- `applySecurity()` installs JSON parsing. Do not register a second JSON parser before it if you want its body size setting to apply.
- The in-memory cache is local to one Node.js process and is not shared across servers.
- CORS is enforced by browsers. API clients such as Postman do not apply browser CORS restrictions.
