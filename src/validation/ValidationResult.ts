import type { ValidationIssue } from "./ValidationIssue.js";

/**
 * Successful validation always contains data; failed validation contains issues.
 */
export type ValidationResult<T> =
  | {
      success: true;
      data: T;
      issues: [];
    }
  | {
      success: false;
      issues: ValidationIssue[];
    };
