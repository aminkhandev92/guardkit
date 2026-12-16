export type LogLevel = "debug" | "info" | "warn" | "error";

export type LogFields = Readonly<Record<string, unknown>>;

export interface LoggerOptions {
  /** Minimum level to write. Defaults to "info". */
  level?: LogLevel;

  /** Optional service name included in each log entry. */
  service?: string;

  /** Field names whose values should be hidden. */
  redactKeys?: readonly string[];
}

export interface Logger {
  debug(message: string, fields?: LogFields): void;
  info(message: string, fields?: LogFields): void;
  warn(message: string, fields?: LogFields): void;
  error(message: string, fields?: LogFields): void;
}
