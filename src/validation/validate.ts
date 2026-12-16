import type { FieldSchema, ObjectSchema } from "./types.js";
import type { ValidationIssue } from "./ValidationIssue.js";
import type { ValidationResult } from "./ValidationResult.js";

function validateField(
  path: string,
  value: unknown,
  rule: FieldSchema,
  issues: ValidationIssue[],
): unknown {
  if (value === undefined || value === null) {
    if (rule.required) {
      issues.push({
        path,
        code: "required",
        message: `${path} is required.`,
      });
    }

    return value;
  }

  let normalized = value;

  if (
    (rule.type === "string" ||
      rule.type === "email" ||
      rule.type === "firstName" ||
      rule.type === "lastName") &&
    typeof normalized === "string" &&
    rule.trim
  ) {
    normalized = normalized.trim();
  }

  const expectedType =
    rule.type === "email" ||
    rule.type === "firstName" ||
    rule.type === "lastName"
      ? "string"
      : rule.type;

  if (typeof normalized !== expectedType) {
    issues.push({
      path,
      code: "type",
      message: `${path} must be a ${expectedType}.`,
    });
    return normalized;
  }

  if (typeof normalized === "string") {
    if (rule.min !== undefined && normalized.length < rule.min) {
      issues.push({
        path,
        code: "min",
        message: `${path} must be at least ${rule.min} characters.`,
      });
    }

    if (rule.max !== undefined && normalized.length > rule.max) {
      issues.push({
        path,
        code: "max",
        message: `${path} must be at most ${rule.max} characters.`,
      });
    }
  }

  if (rule.type === "email" && typeof normalized === "string") {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(normalized)) {
      issues.push({
        path,
        code: "email",
        message: `${path} must be a valid email address.`,
      });
    }
  }

  return normalized;
}

/**
 * Validates an object against a GuardKit schema.
 */
export function validate<TInput extends Record<string, unknown>>(
  schema: ObjectSchema,
  input: TInput,
): ValidationResult<TInput> {
  const issues: ValidationIssue[] = [];
  const data: Record<string, unknown> = { ...input };

  for (const [path, rule] of Object.entries(schema)) {
    data[path] = validateField(path, input[path], rule, issues);
  }

  if (issues.length > 0) {
    return { success: false, issues };
  }

  return {
    success: true,
    data: data as TInput,
    issues: [],
  };
}
