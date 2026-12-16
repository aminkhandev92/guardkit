import { describe, expect, it, vi } from "vitest";
import { createLogger } from "./createLogger.js";
import { redactFields } from "./redact.js";

describe("logging helpers", () => {
  it("redacts sensitive fields recursively without mutating input", () => {
    const fields = {
      user: {
        name: "Amin",
        accessToken: "secret-token",
      },
      password: "secret-password",
    };

    expect(redactFields(fields)).toEqual({
      user: {
        name: "Amin",
        accessToken: "[REDACTED]",
      },
      password: "[REDACTED]",
    });

    expect(fields.user.accessToken).toBe("secret-token");
  });

  it("writes structured JSON and filters below the configured level", () => {
    const output = vi.spyOn(console, "log").mockImplementation(() => {});
    const logger = createLogger({ level: "info", service: "test-service" });

    try {
      logger.debug("hidden message");
      logger.info("server started", { port: 3000 });

      expect(output).toHaveBeenCalledTimes(1);
      expect(JSON.parse(String(output.mock.calls[0]?.[0]))).toMatchObject({
        level: "info",
        service: "test-service",
        message: "server started",
        port: 3000,
      });
    } finally {
      output.mockRestore();
    }
  });
});
