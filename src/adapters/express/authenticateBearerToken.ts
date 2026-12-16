import type { RequestHandler } from "express";
import { errorResponse } from "../../http/response.js";
import { verifyToken } from "../../auth/tokens.js";

export interface BearerTokenOptions {
  /** Keep this secret in an environment variable. */
  secret: string | (() => string | Promise<string>);
  issuer?: string;
  audience?: string;
  rolesClaim?: string;
  permissionsClaim?: string;
}

function stringArrayClaim(value: unknown): string[] | undefined {
  if (
    Array.isArray(value) &&
    value.every((item): item is string => typeof item === "string")
  ) {
    return value;
  }

  return undefined;
}

/**
 * Verifies a Bearer token and populates req.auth from its claims.
 */
export function authenticateBearerToken(
  options: BearerTokenOptions,
): RequestHandler {
  return (req, res, next) => {
    const authorization = req.get("authorization");
    const match = authorization?.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      res
        .status(401)
        .json(errorResponse("UNAUTHENTICATED", "A Bearer token is required."));
      return;
    }

    const token = match[1]!;

    // Promise.resolve()
    //   .then(() =>
    //     typeof options.secret === "function"
    //       ? options.secret()
    //       : options.secret,
    //   )
    //   .then((secret) =>
    //     verifyToken(token, secret, {
    //       ...(options.issuer ? { issuer: options.issuer } : {}),
    //       ...(options.audience ? { audience: options.audience } : {}),
    //     }),
    //   )
    //   .then((payload) => {
    //     const subject = payload.sub;
    //     const roles = stringArrayClaim(payload[options.rolesClaim ?? "roles"]);
    //     const permissions = stringArrayClaim(
    //       payload[options.permissionsClaim ?? "permissions"],
    //     );

    //     if (!subject || !roles) {
    //       res
    //         .status(401)
    //         .json(errorResponse("INVALID_TOKEN", "The token is not valid."));
    //       return;
    //     }

    //     req.auth = {
    //       id: subject,
    //       roles,
    //       ...(permissions ? { permissions } : {}),
    //     };

    //     next();
    //   })
    //   .catch(() => {
    //     res
    //       .status(401)
    //       .json(errorResponse("INVALID_TOKEN", "The token is not valid."));
    //   });

    Promise.resolve()
      .then(() =>
        typeof options.secret === "function"
          ? options.secret()
          : options.secret,
      )
      .then((secret) => {
        if (
          typeof secret !== "string" ||
          new TextEncoder().encode(secret).byteLength < 32
        ) {
          next(new TypeError("JWT secret must be at least 32 bytes long."));
          return;
        }

        return verifyToken(token, secret, {
          ...(options.issuer ? { issuer: options.issuer } : {}),
          ...(options.audience ? { audience: options.audience } : {}),
        }).then(
          (payload) => {
            const subject = payload.sub;
            const roles = stringArrayClaim(
              payload[options.rolesClaim ?? "roles"],
            );
            const permissions = stringArrayClaim(
              payload[options.permissionsClaim ?? "permissions"],
            );

            if (!subject || !roles) {
              res
                .status(401)
                .json(
                  errorResponse("INVALID_TOKEN", "The token is not valid."),
                );
              return;
            }

            req.auth = {
              id: subject,
              roles,
              ...(permissions ? { permissions } : {}),
            };

            next();
          },
          () => {
            res
              .status(401)
              .json(errorResponse("INVALID_TOKEN", "The token is not valid."));
          },
        );
      })
      .catch(next);
  };
}
