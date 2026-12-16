import type { RequestHandler } from "express";
import { errorResponse } from "../../http/response.js";
import { hasPermissions, hasRole } from "../../auth/access.js";

/**
 * Requires an authenticated identity on req.auth.
 */
export const requireAuth: RequestHandler = (req, res, next) => {
  if (!req.auth) {
    res
      .status(401)
      .json(errorResponse("UNAUTHENTICATED", "Authentication is required."));
    return;
  }

  next();
};

/**
 * Allows access when the authenticated identity has any listed role.
 */
export function requireRole(...roles: string[]): RequestHandler {
  return (req, res, next) => {
    if (!req.auth) {
      res
        .status(401)
        .json(errorResponse("UNAUTHENTICATED", "Authentication is required."));
      return;
    }

    if (!hasRole(req.auth.roles, roles)) {
      res
        .status(403)
        .json(errorResponse("FORBIDDEN", "You do not have access."));
      return;
    }

    next();
  };
}

/**
 * Allows access when the identity has every listed permission.
 */
export function requirePermissions(...permissions: string[]): RequestHandler {
  return (req, res, next) => {
    if (!req.auth) {
      res
        .status(401)
        .json(errorResponse("UNAUTHENTICATED", "Authentication is required."));
      return;
    }

    if (!hasPermissions(req.auth.permissions ?? [], permissions)) {
      res
        .status(403)
        .json(errorResponse("FORBIDDEN", "You do not have access."));
      return;
    }

    next();
  };
}
