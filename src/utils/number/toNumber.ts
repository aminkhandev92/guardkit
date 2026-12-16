/**
 * Converts a value to a finite number, or returns the fallback.
 */
export function toNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }

  if (typeof value !== "string" || value.trim() === "") {
    return fallback;
  }

  const result = Number(value);

  return Number.isFinite(result) ? result : fallback;
}
