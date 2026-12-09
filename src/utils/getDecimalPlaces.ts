/**
 * Returns the number of decimal places
 * represented by a finite JavaScript number.
 *
 * Supports scientific notation.
 */
export function getDecimalPlaces(
  value: number,
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  const [
    coefficient,
    exponentPart,
  ] = Math.abs(value)
    .toString()
    .toLowerCase()
    .split('e');

  const exponent =
    Number(exponentPart ?? 0);

  const fractionLength =
    coefficient.split('.')[1]?.length ?? 0;

  return Math.max(
    0,
    fractionLength - exponent,
  );
}