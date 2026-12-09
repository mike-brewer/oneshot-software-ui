export interface NumericRange {
  min: number;
  max: number;
}

export interface NormalizeRangeOptions {
  defaultMin?: number;
  defaultMax?: number;

  allowInfinity?: boolean;
  allowEqual?: boolean;

  invalidOrder?: 'swap' | 'collapse';
}

/**
 * Normalizes numeric bounds into a valid range.
 */
export function normalizeRange(
  min?: number,
  max?: number,
  options: NormalizeRangeOptions = {},
): NumericRange {
  const {
    defaultMin = 0,
    defaultMax = 100,

    allowInfinity = false,
    allowEqual = false,

    invalidOrder = 'swap',
  } = options;

  function isValidMin(
    value: number | undefined,
  ): value is number {
    if (value === undefined) {
      return false;
    }

    return (
      Number.isFinite(value) ||
      (
        allowInfinity &&
        value === -Infinity
      )
    );
  }

  function isValidMax(
    value: number | undefined,
  ): value is number {
    if (value === undefined) {
      return false;
    }

    return (
      Number.isFinite(value) ||
      (
        allowInfinity &&
        value === Infinity
      )
    );
  }

  const fallbackMin =
    isValidMin(defaultMin)
      ? defaultMin
      : 0;

  const fallbackMax =
    isValidMax(defaultMax)
      ? defaultMax
      : 100;

  let safeMin =
    isValidMin(min)
      ? min
      : fallbackMin;

  let safeMax =
    isValidMax(max)
      ? max
      : fallbackMax;

  // Resolve reversed bounds.

  if (safeMin > safeMax) {
    if (invalidOrder === 'swap') {
      [safeMin, safeMax] = [
        safeMax,
        safeMin,
      ];
    } else {
      safeMax = safeMin;
    }
  }

  // Components that calculate percentages
  // generally require a non-zero range.

  if (
    !allowEqual &&
    safeMin === safeMax
  ) {
    const increment = Math.max(
      1,
      Math.abs(safeMin) * Number.EPSILON,
    );

    const expandedMax =
      safeMin + increment;

    if (
      Number.isFinite(expandedMax) &&
      expandedMax > safeMin
    ) {
      safeMax = expandedMax;
    } else {
      safeMin -= increment;
    }
  }

  return {
    min: safeMin,
    max: safeMax,
  };
}