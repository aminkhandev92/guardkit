/**
 * Describes one field validation problem.
 */
export interface ValidationIssue {
  /** Field that failed validation, such as "email" or "profile.name". */
  path: string;

  /** Stable code that applications can use to handle this issue. */
  code: string;

  /** Human-readable explanation of the problem. */
  message: string;
}
