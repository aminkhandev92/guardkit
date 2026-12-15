import type { ValidationIssue } from "./ValidationIssue.js";

/**
 * Result returned after validating an object.
 */
export interface ValidationResult<T> {
  /** True when the input passed every validation rule. */
  success: boolean;

  /** Validated data, available only when validation succeeds. */
  data?: T;

  /** All validation issues found; empty when validation succeeds. */
  issues: ValidationIssue[];
}
