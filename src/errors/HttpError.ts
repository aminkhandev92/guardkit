/**
 * Error that carries an HTTP status and a stable application error code.
 */
export class HttpError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly expose: boolean;

  constructor(
    message: string,
    statusCode: number,
    code = "HTTP_ERROR",
    options: { expose?: boolean; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });

    this.name = "HttpError";
    this.statusCode = statusCode;
    this.code = code;
    this.expose = options.expose ?? statusCode < 500;
  }
}
