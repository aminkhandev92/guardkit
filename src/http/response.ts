import type { ValidationIssue } from "../validation/ValidationIssue.js";

/**
 * Creates a consistent successful response body.
 */
export function successResponse<T>(data: T, message?: string) {
  return {
    success: true as const,
    ...(message === undefined ? {} : { message }),
    data,
  };
}

/**
 * Creates a consistent error response body.
 */
export function errorResponse(
  code: string,
  message: string,
  issues?: readonly ValidationIssue[],
) {
  return {
    success: false as const,
    error: {
      code,
      message,
      ...(issues === undefined || issues.length === 0 ? {} : { issues }),
    },
  };
}
