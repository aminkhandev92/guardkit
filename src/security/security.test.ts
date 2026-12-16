import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { applySecurity } from "./express.js";

describe("Express security middleware", () => {
  it("adds Helmet headers", async () => {
    const app = express();

    applySecurity(app, { headers: true });
    app.get("/health", (_req, res) => res.json({ status: "ok" }));

    const response = await request(app).get("/health").expect(200);

    expect(response.headers["x-content-type-options"]).toBe("nosniff");
  });

  it("allows a configured browser origin through CORS", async () => {
    const app = express();

    applySecurity(app, {
      cors: {
        origins: ["https://app.example.com"],
      },
    });
    app.get("/health", (_req, res) => res.json({ status: "ok" }));

    const response = await request(app)
      .get("/health")
      .set("Origin", "https://app.example.com")
      .expect(200);

    expect(response.headers["access-control-allow-origin"]).toBe(
      "https://app.example.com",
    );
  });

  it("enforces the configured server-wide rate limit", async () => {
    const app = express();

    applySecurity(app, {
      rateLimit: {
        maxRequests: 1,
        windowMs: 60_000,
      },
    });
    app.get("/health", (_req, res) => res.json({ status: "ok" }));

    await request(app).get("/health").expect(200);
    await request(app).get("/health").expect(429);
  });
});
