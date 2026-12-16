# Authentication and Authorization

GuardKit currently provides password hashing helpers, HS256 JWT helpers, Bearer-token middleware, and role and permission checks. It does not provide user storage, login routes, refresh-token storage, OAuth flows, or API key management.

## Password hashing

Use `hashPassword()` before storing a password. Store the returned hash string in the user record, not the original password.

```typescript
import { hashPassword, verifyPassword } from "@aminkhan92/guardkit";

const passwordHash = await hashPassword(password);
// Store passwordHash in your user database.

const matches = await verifyPassword(passwordAttempt, passwordHash);
```

GuardKit uses Node.js `scrypt` with a random salt and a timing-safe key comparison. Your application remains responsible for account creation, login throttling, password reset, and secure database storage.

## Create a token

Call `createToken()` only after your application has verified a user's credentials. Give tokens a short lifetime appropriate to your application.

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

The helper signs tokens with HS256. The shared secret must be at least 32 bytes. Keep it in an environment variable or secret manager, and use the same secret to verify tokens. Optional issuer and audience settings can be set when creating tokens.

## Verify a Bearer token in Express

```typescript
import {
  authenticateBearerToken,
  requireRole,
  requirePermissions,
} from "@aminkhan92/guardkit/express";

const authenticate = authenticateBearerToken({
  secret: () => {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is required.");
    return secret;
  },
  issuer: "my-api",
  audience: "my-app",
});

app.get("/admin", authenticate, requireRole("admin"), adminHandler);

app.delete(
  "/users/:id",
  authenticate,
  requirePermissions("users:delete", "users:manage"),
  deleteUserHandler,
);
```

If you set an issuer or audience when creating the token, pass the matching values to the verifier. The middleware checks the token signature, algorithm, and expiration. It reads `sub`, `roles`, and optional `permissions` claims and stores them on `req.auth`.

Send the token in this HTTP header:

```http
Authorization: Bearer <token>
```

Missing credentials return 401. Invalid tokens return 401. A valid identity that fails a role or permission check receives 403.

## Role and permission rules

- `requireRole("admin", "support")` permits access when the identity has **any** listed role.
- `requirePermissions("users:read", "users:export")` requires **all** listed permissions.
- `requireAuth` checks that `req.auth` exists. Place authentication middleware before it.
- `hasRole()` and `hasPermissions()` are framework-independent helpers available from `@aminkhan92/guardkit`.
- `defineRoles()` and `definePermissions()` preserve string literal types for TypeScript guidance.

## Password and token safety

- Never hard-code secrets or commit them to the repository.
- Do not log passwords, tokens, authorization headers, or secret values.
- A signed JWT is not encrypted; do not put private data in its claims.
- Do not issue a token until the application has authenticated the user.
- Use TLS for network traffic in deployed applications.

## Current limitations

- Only HS256 shared-secret JWT signing and verification are provided.
- Refresh tokens, revocation lists, session storage, OAuth, and API keys are not implemented.
- The example token-generation script is for local development only and must not be exposed as an unauthenticated production endpoint.
- Application-specific rules such as account status, tenant membership, resource ownership, and permission assignment remain the app's responsibility.
