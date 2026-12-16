import { SignJWT, jwtVerify } from "jose";

export interface CreateTokenOptions {
  /** Stable identifier for the user or service. */
  subject: string;

  /** Secret used to sign the token. Keep it in an environment variable. */
  secret: string;

  /** Token lifetime in seconds. */
  expiresInSeconds: number;

  /** Optional token issuer. */
  issuer?: string;

  /** Optional intended audience. */
  audience?: string;

  roles?: readonly string[];
  permissions?: readonly string[];
}

function getSecretKey(secret: string): Uint8Array {
  const key = new TextEncoder().encode(secret);

  if (key.byteLength < 32) {
    throw new TypeError("JWT secret must be at least 32 bytes long.");
  }

  return key;
}

/**
 * Creates a signed HS256 token with an issued-at time and expiration.
 */
export async function createToken(
  options: CreateTokenOptions,
): Promise<string> {
  if (
    !Number.isInteger(options.expiresInSeconds) ||
    options.expiresInSeconds < 1
  ) {
    throw new RangeError("expiresInSeconds must be a positive integer.");
  }

  // const token = new SignJWT({})
  const token = new SignJWT({
    ...(options.roles ? { roles: [...options.roles] } : {}),
    ...(options.permissions ? { permissions: [...options.permissions] } : {}),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(options.subject)
    .setIssuedAt()
    .setExpirationTime(`${options.expiresInSeconds}s`);

  if (options.issuer) {
    token.setIssuer(options.issuer);
  }

  if (options.audience) {
    token.setAudience(options.audience);
  }

  // return token.sign(getSecretKey(options.secret));

  return token.sign(getSecretKey(options.secret));
}

/**
 * Verifies the signature and expiration before returning token claims.
 */
export async function verifyToken(
  token: string,
  secret: string,
  options: { issuer?: string; audience?: string } = {},
) {
  const { payload } = await jwtVerify(token, getSecretKey(secret), {
    algorithms: ["HS256"],
    ...(options.issuer ? { issuer: options.issuer } : {}),
    ...(options.audience ? { audience: options.audience } : {}),
  });

  return payload;
}
