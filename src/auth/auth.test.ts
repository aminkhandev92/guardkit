import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./passwords.js";
import { createToken, verifyToken } from "./tokens.js";

const secret = "test-secret-that-is-at-least-32-bytes-long";

describe("password helpers", () => {
  it("hashes passwords and verifies the correct password", async () => {
    const hash = await hashPassword("correct horse battery staple");

    await expect(
      verifyPassword("correct horse battery staple", hash),
    ).resolves.toBe(true);

    await expect(verifyPassword("wrong password", hash)).resolves.toBe(false);
  });

  it("does not accept malformed password hashes", async () => {
    await expect(verifyPassword("password", "not-a-hash")).resolves.toBe(false);
  });

  it("rejects an empty password when hashing", async () => {
    await expect(hashPassword("")).rejects.toThrow(
      "Password must not be empty.",
    );
  });
});

describe("JWT helpers", () => {
  it("creates and verifies a token with roles and permissions", async () => {
    const token = await createToken({
      subject: "user-123",
      secret,
      expiresInSeconds: 60,
      roles: ["admin"],
      permissions: ["users:read"],
    });

    const payload = await verifyToken(token, secret);

    expect(payload.sub).toBe("user-123");
    expect(payload.roles).toEqual(["admin"]);
    expect(payload.permissions).toEqual(["users:read"]);
  });

  it("rejects a token signed with a different secret", async () => {
    const token = await createToken({
      subject: "user-123",
      secret,
      expiresInSeconds: 60,
    });

    await expect(
      verifyToken(token, "another-test-secret-that-is-at-least-32-bytes-long"),
    ).rejects.toThrow();
  });

  it("rejects secrets shorter than 32 bytes", async () => {
    await expect(
      createToken({
        subject: "user-123",
        secret: "too-short",
        expiresInSeconds: 60,
      }),
    ).rejects.toThrow("JWT secret must be at least 32 bytes long.");
  });
});
