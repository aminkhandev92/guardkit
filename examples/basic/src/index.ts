import multer from "multer";
import {
  createUploadMiddleware,
  authenticateBearerToken,
  requireRole,
  validateBody,
  cacheControl,
  compressResponses,
} from "@aminkhan92/guardkit/express";

import {
  defineConfig,
  validate,
  validateConfig,
  GUARDKIT_VERSION,
  HttpError,
  successResponse,
  createLogger,
  createMemoryCache,
  getPagination,
} from "@aminkhan92/guardkit";

import { applySecurity } from "@aminkhan92/guardkit/security";
import express, { type RequestHandler } from "express";
// import { createLogger } from "../../../src/index.js";

const logger = createLogger({
  level: "debug",
  service: "guardkit-example",
});

logger.info("Example server configured", {
  port: 3000,
  accessToken: "this value should be redacted",
});

const config = defineConfig({
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
});

validateConfig(config);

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
  console.log("Validated user:", result.data);
} else {
  console.error("Validation issues:", result.issues);
}

const response = successResponse(
  { id: "user-1", name: "Amin" },
  "User loaded successfully.",
);

console.log("API response:", response);

const notFound = new HttpError("User not found.", 404, "USER_NOT_FOUND");
console.log("HTTP error:", notFound.statusCode, notFound.code);

const app = express();

// app.use(express.json());
applySecurity(app, {
  headers: true,
  cors: {
    origins: ["http://localhost:3000"],
  },
  rateLimit: {
    maxRequests: 100,
    windowMs: 60_000,
  },
  maxBodyBytes: 1_048_576,
});

app.use(compressResponses());

app.get(
  "/public-info",
  cacheControl({ visibility: "public", maxAgeSeconds: 60 }),
  (_req, res) => {
    res.json(successResponse({ message: "This response can be cached." }));
  },
);

const cache = createMemoryCache<string>({
  maxEntries: 100,
  defaultTtlMs: 60_000,
});

cache.set("greeting", "Hello from GuardKit");
console.log("Cached greeting:", cache.get("greeting"));

console.log("Pagination:", getPagination(2, 10, 45));

const upload = createUploadMiddleware(
  {
    fieldName: "file",
    maxFileSizeBytes: 5 * 1024 * 1024,
    maxFiles: 1,
    allowedMimeTypes: ["image/jpeg", "image/png"],
  },
  multer.memoryStorage(),
);

app.post("/uploads", upload, (req, res) => {
  const file = req.file;

  res.status(201).json(
    successResponse({
      originalName: file?.originalname,
      mimeType: file?.mimetype,
      sizeBytes: file?.size,
    }),
  );
});

// Demo only: a real app must set req.auth after verifying credentials.

// const demoAuthentication: RequestHandler = (req, _res, next) => {
//   req.auth = {
//     id: "demo-user",
//     roles: ["admin"],
//   };
//   next();
// };

// app.get("/admin", demoAuthentication, requireRole("admin"), (_req, res) => {
//   res.json(successResponse({ message: "Admin access granted." }));
// });

const jwtSecret = process.env.GUARDKIT_JWT_SECRET;

if (!jwtSecret) {
  throw new Error("Set GUARDKIT_JWT_SECRET before starting the example.");
}

app.get(
  "/admin",
  authenticateBearerToken({ secret: jwtSecret }),
  requireRole("admin"),
  (_req, res) => {
    res.json(successResponse({ message: "Admin access granted." }));
  },
);

app.post("/users", validateBody(userSchema), (req, res) => {
  res.status(201).json(successResponse(req.body, "User created successfully."));
});

app.listen(3000, () => {
  console.log("GuardKit example listening at http://localhost:3000");
});

console.log(`Using GuardKit ${GUARDKIT_VERSION}`);
