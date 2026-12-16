/**
 * Uppercases the first character and leaves the rest unchanged.
 * An empty string stays empty.
 */
export function capitalize(value: string): string {
  if (value.length === 0) {
    return value;
  }

  return value[0]!.toUpperCase() + value.slice(1);
}
