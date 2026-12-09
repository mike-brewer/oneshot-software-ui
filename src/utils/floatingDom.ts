import {
  createFloatingRect,
} from './floatingPosition';

import type {
  FloatingRect,
  FloatingSize,
} from '../types/overlays';

/**
 * Converts an element's bounding rectangle
 * into our shared geometry format.
 *
 * Coordinates are relative to the viewport,
 * making them suitable for fixed positioning.
 */
export function getElementRect(
  element: Element,
): FloatingRect {
  const rect =
    element.getBoundingClientRect();

  return createFloatingRect(
    rect.left,
    rect.top,
    rect.width,
    rect.height,
  );
}

/**
 * Returns an element's layout dimensions.
 *
 * offsetWidth and offsetHeight are preferred
 * because they are not affected by CSS
 * transform animations.
 */
export function getFloatingElementSize(
  element: HTMLElement,
): FloatingSize {
  return {
    width: element.offsetWidth,
    height: element.offsetHeight,
  };
}

/**
 * Returns the document's layout viewport.
 *
 * clientWidth and clientHeight exclude
 * the browser's standard scrollbar space.
 */
export function getViewportRect(
  ownerDocument: Document,
): FloatingRect {
  const root =
    ownerDocument.documentElement;

  const view =
    ownerDocument.defaultView;

  const width =
    root.clientWidth ||
    view?.innerWidth ||
    0;

  const height =
    root.clientHeight ||
    view?.innerHeight ||
    0;

  return createFloatingRect(
    0,
    0,
    width,
    height,
  );
}

/**
 * Determines whether an element is still
 * connected and participates in layout.
 *
 * This detects display:none, hidden ancestors,
 * and inherited visibility:hidden.
 */
export function isElementVisible(
  element: HTMLElement,
): boolean {
  if (!element.isConnected) {
    return false;
  }

  if (
    element.getClientRects().length === 0
  ) {
    return false;
  }

  const view =
    element.ownerDocument.defaultView;

  if (view) {
    const style =
      view.getComputedStyle(element);

    if (
      style.display === 'none' ||
      style.visibility === 'hidden' ||
      style.visibility === 'collapse'
    ) {
      return false;
    }
  }

  return true;
}

/**
 * Checks whether two rectangles overlap.
 *
 * Useful for detecting anchors that have
 * moved outside the visible viewport.
 */
export function intersectsViewport(
  rect: FloatingRect,

  viewport: FloatingRect,
): boolean {
  return (
    rect.right > viewport.left &&
    rect.left < viewport.right &&
    rect.bottom > viewport.top &&
    rect.top < viewport.bottom
  );
}

/**
 * Finds the document associated with
 * an anchor or floating element.
 */
export function getFloatingDocument(
  anchor?: HTMLElement | null,

  floating?: HTMLElement | null,
): Document | null {
  return (
    anchor?.ownerDocument ??
    floating?.ownerDocument ??
    (
      typeof document !== 'undefined'
        ? document
        : null
    )
  );
}

/**
 * Finds the elements' browser window.
 */
export function getFloatingWindow(
  anchor?: HTMLElement | null,

  floating?: HTMLElement | null,
): Window | null {
  return (
    getFloatingDocument(
      anchor,
      floating,
    )?.defaultView ??
    null
  );
}