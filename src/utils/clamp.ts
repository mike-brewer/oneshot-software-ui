/**
 * Constrains a number to the supplied range.
 *
 * The caller is responsible for supplying
 * a valid range where min <= max.
 *
 * NaN is returned unchanged.
 */
export function clamp(
  value: number,
  min: number,
  max: number,
): number {
  return Math.min(
    max,
    Math.max(min, value),
  );
}