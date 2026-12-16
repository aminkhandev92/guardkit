import cors from "cors";
import express, { type Application, type RequestHandler } from "express";
// import rateLimit from "express-rate-limit";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { validateConfig } from "../config/validateConfig.js";
import type { SecurityConfig } from "./types.js";

/**
 * Installs GuardKit security middleware on an Express app.
 *
 * Call this before registering routes. It adds JSON parsing with the configured
 * size limit, so you don't need a separate express.json() call.
 */
export function applySecurity(
  app: Application,
  config: SecurityConfig = {},
): Application {
  validateConfig({ security: config });

  if (config.headers !== false) {
    app.use(helmet());
  }

  if (config.cors) {
    app.use(
      cors({
        origin: [...config.cors.origins],
        credentials: config.cors.credentials ?? false,
      }),
    );
  }

  if (config.ipRules) {
    const allow = config.ipRules.allow;
    const deny = new Set(config.ipRules.deny ?? []);

    const ipGuard: RequestHandler = (req, res, next) => {
      const ip = req.ip;

      if (!ip || deny.has(ip) || (allow && !allow.includes(ip))) {
        res.status(403).json({
          success: false,
          error: { code: "IP_FORBIDDEN", message: "Request not allowed." },
        });
        return;
      }

      next();
    };

    app.use(ipGuard);
  }

  if (config.rateLimit) {
    app.use(
      rateLimit({
        windowMs: config.rateLimit.windowMs,
        limit: config.rateLimit.maxRequests,
        standardHeaders: "draft-7",
        legacyHeaders: false,
      }),
    );
  }

  app.use(
    express.json({
      limit: config.maxBodyBytes ?? 1_048_576,
    }),
  );

  return app;
}
