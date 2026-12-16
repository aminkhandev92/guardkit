# Getting Started

GuardKit is an under-development TypeScript toolkit for Node.js backends. Its APIs may change, and it is not ready for production use.

## Requirements

- Node.js 22.12 or later
- TypeScript 5.9 or later for TypeScript projects
- Express 4 or 5 for GuardKit's Express adapters

## Installation status

GuardKit is not published to npm yet. The planned scoped package name is `@aminkhan92/guardkit`; installation instructions will be added when a release is available.

For local development, clone the repository, install dependencies, and build:

```powershell
npm install
npm run check
npm run build
```

## Define and validate configuration

```typescript
import { defineConfig, validateConfig } from "@aminkhan92/guardkit";

const config = defineConfig({
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
  security: {
    cors: {
      origins: ["http://localhost:3000"],
    },
    maxBodyBytes: 1_048_576,
  },
});

validateConfig(config);
```

`defineConfig()` provides TypeScript guidance. `validateConfig()` checks supported configuration values at runtime.

## Validate request data

```typescript
import { validate } from "@aminkhan92/guardkit";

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

const result = validate(userSchema, {
  firstName: "Amin",
  email: "amin@example.com",
});

if (result.success) {
  console.log(result.data);
} else {
  console.error(result.issues);
}
```

## Express adapters

Express-specific helpers are imported from `@aminkhan92/guardkit/express`. Security setup is imported from `@aminkhan92/guardkit/security`.

See [Express integration](./express.md) for validation, security, authentication, and upload examples.

## Current limitations

- Validation currently supports flat object schemas and basic field rules.
- JWT authentication uses HS256 shared secrets.
- Upload MIME checks use the MIME value supplied by the request; they do not inspect file contents.
- The in-memory cache only exists inside one running process.
