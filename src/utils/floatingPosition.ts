import { clamp } from './clamp';

import type {
  FloatingAlignment,
  FloatingArrowPosition,
  FloatingDirection,
  FloatingOverflow,
  FloatingPlacement,
  FloatingPoint,
  FloatingPositionOptions,
  FloatingPositionResult,
  FloatingRect,
  FloatingSide,
  FloatingSize,
} from '../types/overlays';

// --------------------------------------------------
// Numeric helpers
// --------------------------------------------------

function nonNegative(
  value: number,
  fallback = 0,
): number {
  return Number.isFinite(value)
    ? Math.max(0, value)
    : fallback;
}

function finite(
  value: number,
  fallback = 0,
): number {
  return Number.isFinite(value)
    ? value
    : fallback;
}

// --------------------------------------------------
// Rectangle utilities
// --------------------------------------------------

export function createFloatingRect(
  x: number,
  y: number,
  width: number,
  height: number,
): FloatingRect {
  const safeX = finite(x);
  const safeY = finite(y);

  const safeWidth = nonNegative(width);
  const safeHeight = nonNegative(height);

  return {
    x: safeX,
    y: safeY,

    width: safeWidth,
    height: safeHeight,

    top: safeY,
    left: safeX,

    right: safeX + safeWidth,
    bottom: safeY + safeHeight,
  };
}

export function createPointRect(
  point: FloatingPoint,
): FloatingRect {
  return createFloatingRect(
    point.x,
    point.y,
    0,
    0,
  );
}

// --------------------------------------------------
// Placement utilities
// --------------------------------------------------

export function parseFloatingPlacement(
  placement: FloatingPlacement,
): {
  side: FloatingSide;
  alignment: FloatingAlignment;
} {
  const [side, alignment] =
    placement.split('-');

  return {
    side: side as FloatingSide,

    alignment:
      (alignment as FloatingAlignment) ??
      'center',
  };
}

export function createFloatingPlacement(
  side: FloatingSide,

  alignment: FloatingAlignment,
): FloatingPlacement {
  if (alignment === 'center') {
    return side;
  }

  return `${side}-${alignment}`;
}

export function getOppositeSide(
  side: FloatingSide,
): FloatingSide {
  switch (side) {
    case 'top':
      return 'bottom';

    case 'bottom':
      return 'top';

    case 'left':
      return 'right';

    case 'right':
      return 'left';
  }
}

export function isVerticalSide(
  side: FloatingSide,
): boolean {
  return (
    side === 'top' ||
    side === 'bottom'
  );
}

// --------------------------------------------------
// Viewport boundaries
// --------------------------------------------------

function getPaddedViewport(
  viewport: FloatingRect,

  padding: number,
): FloatingRect {
  const horizontalPadding = Math.min(
    padding,
    viewport.width / 2,
  );

  const verticalPadding = Math.min(
    padding,
    viewport.height / 2,
  );

  return createFloatingRect(
    viewport.left + horizontalPadding,

    viewport.top + verticalPadding,

    viewport.width -
      horizontalPadding * 2,

    viewport.height -
      verticalPadding * 2,
  );
}

// --------------------------------------------------
// Available space
// --------------------------------------------------

export function getAvailableSpace(
  anchor: FloatingRect,

  viewport: FloatingRect,

  offset = 0,
): Record<FloatingSide, number> {
  const gap = nonNegative(offset);

  return {
    top: clamp(
      anchor.top - viewport.top - gap,
      0,
      viewport.height,
    ),

    bottom: clamp(
      viewport.bottom -
        anchor.bottom -
        gap,
      0,
      viewport.height,
    ),

    left: clamp(
      anchor.left - viewport.left - gap,
      0,
      viewport.width,
    ),

    right: clamp(
      viewport.right -
        anchor.right -
        gap,
      0,
      viewport.width,
    ),
  };
}

// --------------------------------------------------
// Initial placement
// --------------------------------------------------

function calculateCoordinates(
  anchor: FloatingRect,

  floating: FloatingSize,

  side: FloatingSide,

  alignment: FloatingAlignment,

  offset: number,

  direction: FloatingDirection,
): FloatingPoint {
  let x =
    anchor.left +
    (anchor.width - floating.width) / 2;

  let y =
    anchor.top +
    (anchor.height - floating.height) / 2;

  if (isVerticalSide(side)) {
    y =
      side === 'top'
        ? anchor.top -
          floating.height -
          offset
        : anchor.bottom + offset;

    const startX =
      direction === 'rtl'
        ? anchor.right - floating.width
        : anchor.left;

    const endX =
      direction === 'rtl'
        ? anchor.left
        : anchor.right - floating.width;

    if (alignment === 'start') {
      x = startX;
    }

    if (alignment === 'end') {
      x = endX;
    }
  } else {
    x =
      side === 'left'
        ? anchor.left -
          floating.width -
          offset
        : anchor.right + offset;

    if (alignment === 'start') {
      y = anchor.top;
    }

    if (alignment === 'end') {
      y =
        anchor.bottom -
        floating.height;
    }
  }

  return { x, y };
}

// --------------------------------------------------
// Overflow calculations
// --------------------------------------------------

export function calculateFloatingOverflow(
  position: FloatingPoint,

  floating: FloatingSize,

  viewport: FloatingRect,
): FloatingOverflow {
  return {
    top: Math.max(
      0,
      viewport.top - position.y,
    ),

    right: Math.max(
      0,
      position.x +
        floating.width -
        viewport.right,
    ),

    bottom: Math.max(
      0,
      position.y +
        floating.height -
        viewport.bottom,
    ),

    left: Math.max(
      0,
      viewport.left - position.x,
    ),
  };
}

// --------------------------------------------------
// Automatic flipping
// --------------------------------------------------

function resolveSide(
  requestedSide: FloatingSide,

  floating: FloatingSize,

  availableSpace: Record<
    FloatingSide,
    number
  >,

  flip: boolean,
): FloatingSide {
  if (!flip) {
    return requestedSide;
  }

  const oppositeSide =
    getOppositeSide(requestedSide);

  const requiredSize =
    isVerticalSide(requestedSide)
      ? floating.height
      : floating.width;

  const preferredSpace =
    availableSpace[requestedSide];

  const oppositeSpace =
    availableSpace[oppositeSide];

  // Keep the preferred placement
  // whenever it fits.

  if (preferredSpace >= requiredSize) {
    return requestedSide;
  }

  // Otherwise, flip when the opposite
  // side provides more room.

  if (oppositeSpace > preferredSpace) {
    return oppositeSide;
  }

  return requestedSide;
}

// --------------------------------------------------
// Viewport shifting
// --------------------------------------------------

function shiftCoordinate(
  value: number,

  elementSize: number,

  minimum: number,

  maximum: number,
): number {
  // If the overlay is larger than the
  // available viewport, align it with
  // the leading boundary.

  const upperBound = Math.max(
    minimum,

    maximum - elementSize,
  );

  return clamp(
    value,
    minimum,
    upperBound,
  );
}

function shiftCoordinates(
  position: FloatingPoint,

  floating: FloatingSize,

  viewport: FloatingRect,

  side: FloatingSide,

  shift: boolean,

  shiftMainAxis: boolean,
): FloatingPoint {
  let { x, y } = position;

  const vertical =
    isVerticalSide(side);

  if (
    (shift && vertical) ||
    (shiftMainAxis && !vertical)
  ) {
    x = shiftCoordinate(
      x,

      floating.width,

      viewport.left,

      viewport.right,
    );
  }

  if (
    (shift && !vertical) ||
    (shiftMainAxis && vertical)
  ) {
    y = shiftCoordinate(
      y,

      floating.height,

      viewport.top,

      viewport.bottom,
    );
  }

  return { x, y };
}

// --------------------------------------------------
// Arrow positioning
// --------------------------------------------------

function calculateArrowPosition(
  anchor: FloatingRect,

  floating: FloatingSize,

  position: FloatingPoint,

  side: FloatingSide,

  arrowSize: number,

  arrowPadding: number,
): FloatingArrowPosition {
  const vertical =
    isVerticalSide(side);

  const availableLength =
    vertical
      ? floating.width
      : floating.height;

  const effectiveArrowSize =
    Math.min(
      arrowSize,
      availableLength,
    );

  const maximumStart = Math.max(
    0,

    availableLength -
      effectiveArrowSize,
  );

  const padding = Math.min(
    arrowPadding,

    maximumStart / 2,
  );

  const idealPosition =
    vertical
      ? anchor.left +
        anchor.width / 2 -
        position.x -
        effectiveArrowSize / 2
      : anchor.top +
        anchor.height / 2 -
        position.y -
        effectiveArrowSize / 2;

  const actualPosition = clamp(
    idealPosition,

    padding,

    maximumStart - padding,
  );

  return {
    x: vertical
      ? actualPosition
      : null,

    y: vertical
      ? null
      : actualPosition,

    centerOffset:
      idealPosition -
      actualPosition,
  };
}

// --------------------------------------------------
// Main positioning engine
// --------------------------------------------------

export function computeFloatingPosition({
  anchor,

  floating,

  viewport,

  placement = 'bottom-start',

  direction = 'ltr',

  offset = 8,

  viewportPadding = 8,

  flip = true,

  shift = true,

  shiftMainAxis = false,

  matchAnchorWidth = false,

  constrainSize = false,

  arrowSize = 8,

  arrowPadding = 6,
}: FloatingPositionOptions): FloatingPositionResult {
  const safeOffset =
    nonNegative(offset, 8);

  const safePadding =
    nonNegative(viewportPadding, 8);

  const safeArrowSize =
    nonNegative(arrowSize, 8);

  const safeArrowPadding =
    nonNegative(arrowPadding, 6);

  const bounds = getPaddedViewport(
    viewport,

    safePadding,
  );

  const requested =
    parseFloatingPlacement(placement);

  // Resolve the intended overlay dimensions.

  const desiredSize: FloatingSize = {
    width: matchAnchorWidth
      ? anchor.width
      : nonNegative(floating.width),

    height:
      nonNegative(floating.height),
  };

  // Determine available space in all directions.

  const availableSpace =
    getAvailableSpace(
      anchor,

      bounds,

      safeOffset,
    );

  // Resolve the placement.

  const side = resolveSide(
    requested.side,

    desiredSize,

    availableSpace,

    flip,
  );

  const alignment =
    requested.alignment;

  const vertical =
    isVerticalSide(side);

  const availableWidth = vertical
    ? bounds.width
    : availableSpace[side];

  const availableHeight = vertical
    ? availableSpace[side]
    : bounds.height;

  // Optionally calculate constrained dimensions.
  //
  // The consuming component must apply these
  // dimensions to its actual rendered content.

  const size: FloatingSize = {
    width: constrainSize
      ? Math.min(
          desiredSize.width,
          availableWidth,
        )
      : desiredSize.width,

    height: constrainSize
      ? Math.min(
          desiredSize.height,
          availableHeight,
        )
      : desiredSize.height,
  };

  // Calculate the requested position.

  const initialPosition =
    calculateCoordinates(
      anchor,

      size,

      side,

      alignment,

      safeOffset,

      direction,
    );

  // Shift the overlay into the viewport.

  const position = shiftCoordinates(
    initialPosition,

    size,

    bounds,

    side,

    shift,

    shiftMainAxis,
  );

  // Calculate any remaining overflow.

  const overflow =
    calculateFloatingOverflow(
      position,

      size,

      bounds,
    );

  // Calculate the arrow's relative position.

  const arrow = calculateArrowPosition(
    anchor,

    size,

    position,

    side,

    safeArrowSize,

    safeArrowPadding,
  );

  return {
    ...position,

    side,

    alignment,

    placement:
      createFloatingPlacement(
        side,
        alignment,
      ),

    availableWidth,

    availableHeight,

    anchorWidth: anchor.width,

    anchorHeight: anchor.height,

    width: size.width,

    height: size.height,

    overflow,

    arrow,
  };
}