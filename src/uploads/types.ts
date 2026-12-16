/**
 * Limits and file type rules for one upload field.
 */
export interface UploadConfig {
  /** Name of the multipart form field, such as "photo" or "videos". */
  fieldName: string;

  /** Maximum size allowed for each file, in bytes. */
  maxFileSizeBytes: number;

  /** Maximum number of files accepted for this field. */
  maxFiles: number;

  /**
   * Allowed MIME types, such as "image/jpeg" or "video/mp4".
   * These values come from the upload request and do not verify file contents.
   */
  allowedMimeTypes: readonly string[];
}
