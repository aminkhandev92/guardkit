import type { LogFields } from "./types.js";

const DEFAULT_REDACT_KEYS = [
  "password",
  "token",
  "secret",
  "authorization",
  "cookie",
  "apikey",
] as const;

function isSensitiveKey(key: string, extraKeys: readonly string[]): boolean {
  const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, "");
  const sensitiveKeys = [...DEFAULT_REDACT_KEYS, ...extraKeys].map((item) =>
    item.toLowerCase().replace(/[^a-z0-9]/g, ""),
  );

  return sensitiveKeys.some(
    (sensitiveKey) =>
      normalized === sensitiveKey || normalized.endsWith(sensitiveKey),
  );
}

/**
 * Returns a safe copy of structured log fields with sensitive values hidden.
 */
export function redactFields(
  fields: LogFields,
  extraKeys: readonly string[] = [],
): Record<string, unknown> {
  const seen = new WeakSet<object>();

  const visit = (value: unknown): unknown => {
    if (Array.isArray(value)) {
      return value.map(visit);
    }

    if (typeof value !== "object" || value === null) {
      return value;
    }

    if (seen.has(value)) {
      return "[Circular]";
    }

    seen.add(value);

    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        isSensitiveKey(key, extraKeys) ? "[REDACTED]" : visit(item),
      ]),
    );
  };

  return visit(fields) as Record<string, unknown>;
}
