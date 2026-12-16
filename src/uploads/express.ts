import type { RequestHandler } from "express";
import multer from "multer";
import type { StorageEngine } from "multer";
import { errorResponse } from "../http/response.js";
import { validateUploadConfig } from "./validateConfig.js";
import type { UploadConfig } from "./types.js";

export type UploadMode = "single" | "multiple";

/**
 * Creates an Express upload middleware.
 * The app supplies its own Multer storage engine.
 */
export function createUploadMiddleware(
  config: UploadConfig,
  storage: StorageEngine,
  mode: UploadMode = "single",
): RequestHandler {
  validateUploadConfig(config);

  const allowedTypes = new Set(config.allowedMimeTypes);

  const parser = multer({
    storage,
    limits: {
      fileSize: config.maxFileSizeBytes,
      files: config.maxFiles,
    },
    fileFilter: (_req, file, callback) => {
      if (!allowedTypes.has(file.mimetype)) {
        callback(new Error("UNSUPPORTED_UPLOAD_TYPE"));
        return;
      }

      callback(null, true);
    },
  });

  const parse =
    mode === "single"
      ? parser.single(config.fieldName)
      : parser.array(config.fieldName, config.maxFiles);

  return (req, res, next) => {
    parse(req, res, (error: unknown) => {
      if (!error) {
        next();
        return;
      }

      const code =
        typeof error === "object" && error !== null && "code" in error
          ? error.code
          : undefined;

      if (code === "LIMIT_FILE_SIZE") {
        res
          .status(413)
          .json(
            errorResponse("UPLOAD_TOO_LARGE", "An uploaded file is too large."),
          );
        return;
      }

      if (code === "LIMIT_UNEXPECTED_FILE" || code === "LIMIT_FILE_COUNT") {
        res
          .status(400)
          .json(
            errorResponse(
              "UPLOAD_TOO_MANY_FILES",
              "Too many files were included in this upload.",
            ),
          );
        return;
      }

      if (
        error instanceof Error &&
        error.message === "UNSUPPORTED_UPLOAD_TYPE"
      ) {
        res
          .status(415)
          .json(
            errorResponse(
              "UPLOAD_TYPE_NOT_ALLOWED",
              "This file type is not allowed.",
            ),
          );
        return;
      }

      next(error);
    });
  };
}
