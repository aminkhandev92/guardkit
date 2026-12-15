/**
 * Returns an array with duplicate values removed.
 * Keeps the first occurrence of each value.
 */
export function unique<T>(values: readonly T[]): T[] {
  return [...new Set(values)];
}
