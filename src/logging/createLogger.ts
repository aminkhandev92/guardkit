import { redactFields } from "./redact.js";
import type { Logger, LoggerOptions, LogLevel } from "./types.js";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

/**
 * Creates a JSON logger with level filtering and sensitive-field redaction.
 */
export function createLogger(options: LoggerOptions = {}): Logger {
  const minimumLevel = options.level ?? "info";
  const minimumPriority = LEVEL_PRIORITY[minimumLevel];

  const write = (
    level: LogLevel,
    message: string,
    fields: Readonly<Record<string, unknown>> = {},
  ): void => {
    if (LEVEL_PRIORITY[level] < minimumPriority) {
      return;
    }

    const entry = {
      ...redactFields(fields, options.redactKeys),
      timestamp: new Date().toISOString(),
      level,
      ...(options.service ? { service: options.service } : {}),
      message,
    };

    const output = JSON.stringify(entry);

    if (level === "error") {
      console.error(output);
    } else if (level === "warn") {
      console.warn(output);
    } else {
      console.log(output);
    }
  };

  return {
    debug: (message, fields) => write("debug", message, fields),
    info: (message, fields) => write("info", message, fields),
    warn: (message, fields) => write("warn", message, fields),
    error: (message, fields) => write("error", message, fields),
  };
}
