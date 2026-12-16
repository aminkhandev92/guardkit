import { HttpError } from "./HttpError.js";

/**
 * HTTP 404 error for a requested resource that could not be found.
 */
export class NotFoundError extends HttpError {
  constructor(message = "Resource not found.") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}
