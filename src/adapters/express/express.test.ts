import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createToken } from "../../auth/tokens.js";
import { validateBody } from "./validateBody.js";
import { authenticateBearerToken } from "./authenticateBearerToken.js";
import { requireRole } from "./authorization.js";
const secret = "test-secret-that-is-at-least-32-bytes-long";

const userSchema = {
  name: {
    type: "string",
    required: true,
    min: 2,
    trim: true,
  },
} as const;

function createValidationApp() {
  const app = express();
  app.use(express.json());

  app.post("/users", validateBody(userSchema), (req, res) => {
    res.status(201).json({ user: req.body });
  });

  return app;
}

function createProtectedApp() {
  const app = express();

  app.get(
    "/admin",
    authenticateBearerToken({ secret }),
    requireRole("admin"),
    (_req, res) => {
      res.json({ message: "Admin access granted." });
    },
  );

  return app;
}

describe("Express validation middleware", () => {
  it("accepts valid input and returns the trimmed body", async () => {
    const response = await request(createValidationApp())
      .post("/users")
      .send({ name: " Amin " })
      .expect(201);

    expect(response.body).toEqual({
      user: { name: "Amin" },
    });
  });

  it("returns a JSON validation error for invalid input", async () => {
    const response = await request(createValidationApp())
      .post("/users")
      .send({ name: "A" })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: "name",
          code: "min",
        }),
      ]),
    );
  });
});

describe("Express authentication and authorization middleware", () => {
  it("rejects a request without a Bearer token", async () => {
    const response = await request(createProtectedApp())
      .get("/admin")
      .expect(401);

    expect(response.body.error.code).toBe("UNAUTHENTICATED");
  });

  it("allows a valid token with the required role", async () => {
    const token = await createToken({
      subject: "admin-1",
      secret,
      expiresInSeconds: 60,
      roles: ["admin"],
    });

    const response = await request(createProtectedApp())
      .get("/admin")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(response.body.message).toBe("Admin access granted.");
  });

  it("forbids a valid token without the required role", async () => {
    const token = await createToken({
      subject: "user-1",
      secret,
      expiresInSeconds: 60,
      roles: ["user"],
    });

    const response = await request(createProtectedApp())
      .get("/admin")
      .set("Authorization", `Bearer ${token}`)
      .expect(403);

    expect(response.body.error.code).toBe("FORBIDDEN");
  });
});
