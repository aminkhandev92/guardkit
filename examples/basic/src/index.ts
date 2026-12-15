import {
  defineConfig,
  validate,
  validateConfig,
  GUARDKIT_VERSION,
  HttpError,
  successResponse,
} from "guardkit";

import { applySecurity } from "guardkit/security";

import express from "express";
import { validateBody } from "guardkit/express";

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

app.post("/users", validateBody(userSchema), (req, res) => {
  res.status(201).json(successResponse(req.body, "User created successfully."));
});

app.listen(3000, () => {
  console.log("GuardKit example listening at http://localhost:3000");
});

console.log(`Using GuardKit ${GUARDKIT_VERSION}`);
