import { describe, expect, it } from "vitest";
import { validate } from "./validate.js";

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

describe("validate", () => {
  it("accepts valid data and trims configured strings", () => {
    const result = validate(userSchema, {
      firstName: " Amin ",
      email: " amin@example.com ",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.firstName).toBe("Amin");
      expect(result.data.email).toBe("amin@example.com");
    }
  });

  it("reports required fields that are missing", () => {
    const result = validate(userSchema, { firstName: "Amin" });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.issues).toContainEqual(
        expect.objectContaining({
          path: "email",
          code: "required",
        }),
      );
    }
  });

  it("reports type and email format errors", () => {
    const result = validate(userSchema, {
      firstName: 42,
      email: "not-an-email",
    });

    expect(result.success).toBe(false);

    if (!result.success) {
      expect(result.issues).toContainEqual(
        expect.objectContaining({
          path: "firstName",
          code: "type",
        }),
      );

      expect(result.issues).toContainEqual(
        expect.objectContaining({
          path: "email",
          code: "email",
        }),
      );
    }
  });

  it("keeps input fields that are not listed in the schema", () => {
    const result = validate(userSchema, {
      firstName: "Amin",
      email: "amin@example.com",
      extra: "kept",
    });

    expect(result.success).toBe(true);

    if (result.success) {
      expect(result.data.extra).toBe("kept");
    }
  });
});
