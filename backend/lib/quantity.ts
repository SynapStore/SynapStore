/**
 * Parse a quantity that must be a positive integer.
 * Rejects fractions, scientific notation, and mixed strings that parseInt would truncate
 * (for example "1.9", "2abc", "1e2").
 */
export function parsePositiveInteger(value: unknown): number | null {
  if (typeof value === "number") {
    if (
      !Number.isInteger(value) ||
      value <= 0 ||
      !Number.isSafeInteger(value)
    ) {
      return null;
    }
    return value;
  }

  if (typeof value === "string") {
    if (!/^[1-9]\d*$/.test(value)) {
      return null;
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
      return null;
    }
    return parsed;
  }

  return null;
}
