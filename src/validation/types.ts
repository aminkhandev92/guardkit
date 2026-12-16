/**
 * Supported GuardKit field types.
 */
export type FieldType =
  | "string"
  | "number"
  | "boolean"
  | "email"
  | "firstName"
  | "lastName";

/**
 * Rules developers can set for one field.
 */
export interface FieldSchema {
  type: FieldType;
  required?: boolean;
  min?: number;
  max?: number;
  trim?: boolean;
}

/**
 * A schema maps field names to their validation rules.
 */
export type ObjectSchema = Record<string, FieldSchema>;
