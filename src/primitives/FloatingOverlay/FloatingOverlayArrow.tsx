import {
  type CSSProperties,
} from 'react';

import {
  classNames,
} from '../../utils/classNames';

import type {
  FloatingArrowPosition,
  FloatingSide,
} from '../../types/overlays';

export interface FloatingOverlayArrowProps {
  side: FloatingSide;

  position: FloatingArrowPosition;

  size?: number;

  hideWhenOffCenter?: boolean;

  maxCenterOffset?: number;

  className?: string;

  style?: CSSProperties;
}

/**
 * Internal visual arrow for a floating overlay.
 *
 * The supplied position represents the arrow's
 * leading edge along the overlay's alignment axis.
 */
export function FloatingOverlayArrow({
  side,

  position,

  size = 8,

  hideWhenOffCenter = true,

  maxCenterOffset,

  className,

  style,
}: FloatingOverlayArrowProps) {
  const safeSize =
    Number.isFinite(size)
      ? Math.max(0, size)
      : 8;

  const safeMaxOffset =
    maxCenterOffset !== undefined &&
    Number.isFinite(maxCenterOffset)
      ? Math.max(0, maxCenterOffset)
      : safeSize;

  const vertical =
    side === 'top' ||
    side === 'bottom';

  const coordinate = vertical
    ? position.x
    : position.y;

  if (
    safeSize === 0 ||
    coordinate === null
  ) {
    return null;
  }

  if (
    hideWhenOffCenter &&
    Math.abs(position.centerOffset) >
      safeMaxOffset
  ) {
    return null;
  }

  const classes = classNames(
    'os-floating-overlay__arrow',

    `os-floating-overlay__arrow--${side}`,

    className,
  );

  const arrowStyle = {
    ...style,

    '--os-floating-arrow-size':
      `${safeSize}px`,

    left: vertical
      ? coordinate
      : undefined,

    top: vertical
      ? undefined
      : coordinate,
  } as CSSProperties;

  return (
    <span
      aria-hidden="true"
      className={classes}
      style={arrowStyle}
    />
  );
}