import { clamp } from './clamp';

/**
 * Rounds a finite number to the requested
 * number of decimal places.
 *
 * Precision is constrained to 0–15.
 * Non-finite values are returned unchanged.
 */
export function roundToPrecision(
  value: number,
  precision = 0,
): number {
  if (!Number.isFinite(value)) {
    return value;
  }

  const safePrecision =
    Number.isFinite(precision)
      ? clamp(
          Math.trunc(precision),
          0,
          15,
        )
      : 0;

  const rounded = Number(
    value.toFixed(safePrecision),
  );

  // Avoid exposing negative zero.

  return Object.is(rounded, -0)
    ? 0
    : rounded;
}