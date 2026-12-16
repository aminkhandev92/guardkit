import type { UploadConfig } from "./types.js";

/**
 * Checks upload limits and allowed MIME type settings.
 */
export function validateUploadConfig(config: UploadConfig): UploadConfig {
  if (config.fieldName.trim() === "") {
    throw new TypeError("Upload config: fieldName must not be empty.");
  }

  if (
    !Number.isInteger(config.maxFileSizeBytes) ||
    config.maxFileSizeBytes < 1
  ) {
    throw new TypeError(
      "Upload config: maxFileSizeBytes must be a positive integer.",
    );
  }

  if (!Number.isInteger(config.maxFiles) || config.maxFiles < 1) {
    throw new TypeError("Upload config: maxFiles must be a positive integer.");
  }

  if (
    config.allowedMimeTypes.length === 0 ||
    config.allowedMimeTypes.some(
      (type) => typeof type !== "string" || type.trim() === "",
    )
  ) {
    throw new TypeError(
      "Upload config: allowedMimeTypes must contain non-empty MIME types.",
    );
  }

  return config;
}
