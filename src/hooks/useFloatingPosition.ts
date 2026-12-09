import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from 'react';

import {
  computeFloatingPosition,
  createPointRect,
  parseFloatingPlacement,
} from '../utils/floatingPosition';

import {
  getElementRect,
  getFloatingDocument,
  getFloatingElementSize,
  getViewportRect,
  intersectsViewport,
  isElementVisible,
} from '../utils/floatingDom';

import {
  useLatestRef,
} from './useLatestRef';

import type {
  FloatingDirection,
  FloatingPlacement,
  FloatingPoint,
  FloatingPositionResult,
  FloatingSize,
} from '../types/overlays';

// Preserve existing type imports from
// useFloatingPosition.ts.

export type {
  FloatingSide,
  FloatingAlignment,
  FloatingPlacement,
  FloatingPoint,
} from '../types/overlays';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Public hook types
// --------------------------------------------------

export interface UseFloatingPositionOptions {
  open: boolean;

  anchorRef: RefObject<
    HTMLElement | null
  >;

  floatingRef: RefObject<
    HTMLElement | null
  >;

  placement?: FloatingPlacement;

  direction?: FloatingDirection;

  offset?: number;

  viewportPadding?: number;

  /**
   * Virtual anchor for context menus
   * and pointer-positioned overlays.
   *
   * Uses viewport-relative coordinates.
   */
  point?: FloatingPoint | null;

  flip?: boolean;

  shift?: boolean;

  shiftMainAxis?: boolean;

  matchAnchorWidth?: boolean;

  constrainSize?: boolean;

  arrowSize?: number;

  arrowPadding?: number;

  /**
   * Optional unconstrained content size.
   *
   * Useful when the rendered overlay has
   * already been limited by max-height
   * or max-width.
   */
  preferredSize?: FloatingSize;

  /**
   * Track anchor movement that is not
   * caused by scroll or resize events.
   */
  trackLayout?: boolean;

  /**
   * Treat an offscreen anchor as hidden.
   */
  hideWhenAnchorOutsideViewport?: boolean;
}

export interface FloatingPositionState
  extends FloatingPositionResult {
  ready: boolean;

  anchorHidden: boolean;
}

export interface UseFloatingPositionResult
  extends FloatingPositionState {
  update: () => void;
}

// --------------------------------------------------
// Initial state
// --------------------------------------------------

function createInitialState(
  placement: FloatingPlacement,
): FloatingPositionState {
  const {
    side,
    alignment,
  } = parseFloatingPlacement(
    placement,
  );

  return {
    x: 0,
    y: 0,

    side,
    alignment,
    placement,

    availableWidth: 0,
    availableHeight: 0,

    anchorWidth: 0,
    anchorHeight: 0,

    width: 0,
    height: 0,

    overflow: {
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
    },

    arrow: {
      x: null,
      y: null,
      centerOffset: 0,
    },

    ready: false,

    anchorHidden: false,
  };
}

// --------------------------------------------------
// State comparison
// --------------------------------------------------

function positionsEqual(
  previous: FloatingPositionState,

  next: FloatingPositionState,
): boolean {
  return (
    previous.x === next.x &&
    previous.y === next.y &&

    previous.side === next.side &&
    previous.alignment === next.alignment &&
    previous.placement === next.placement &&

    previous.availableWidth ===
      next.availableWidth &&

    previous.availableHeight ===
      next.availableHeight &&

    previous.anchorWidth ===
      next.anchorWidth &&

    previous.anchorHeight ===
      next.anchorHeight &&

    previous.width === next.width &&
    previous.height === next.height &&

    previous.ready === next.ready &&

    previous.anchorHidden ===
      next.anchorHidden &&

    previous.overflow.top ===
      next.overflow.top &&

    previous.overflow.right ===
      next.overflow.right &&

    previous.overflow.bottom ===
      next.overflow.bottom &&

    previous.overflow.left ===
      next.overflow.left &&

    previous.arrow.x ===
      next.arrow.x &&

    previous.arrow.y ===
      next.arrow.y &&

    previous.arrow.centerOffset ===
      next.arrow.centerOffset
  );
}

// --------------------------------------------------
// Main hook
// --------------------------------------------------

export function useFloatingPosition({
  open,

  anchorRef,

  floatingRef,

  placement = 'bottom-start',

  direction = 'ltr',

  offset = 8,

  viewportPadding = 8,

  point = null,

  flip = true,

  shift = true,

  // Preserve the original hook's behavior
  // of clamping both viewport coordinates.

  shiftMainAxis = true,

  matchAnchorWidth = false,

  constrainSize = false,

  arrowSize = 8,

  arrowPadding = 6,

  preferredSize,

  trackLayout = true,

  hideWhenAnchorOutsideViewport = false,
}: UseFloatingPositionOptions): UseFloatingPositionResult {
  const [position, setPosition] =
    useState<FloatingPositionState>(
      () =>
        createInitialState(placement),
    );

  const lastPositionRef =
    useRef<FloatingPositionState>(
      position,
    );

  // Store the most recent positioning options
  // without rebuilding the measurement callback
  // on every render.

  const optionsRef = useLatestRef({
    open,

    placement,

    direction,

    offset,

    viewportPadding,

    point,

    flip,

    shift,

    shiftMainAxis,

    matchAnchorWidth,

    constrainSize,

    arrowSize,

    arrowPadding,

    preferredSize,

    hideWhenAnchorOutsideViewport,
  });

  // Publish new positioning state only
  // when the calculated result changes.

  const publish = useCallback(
    (
      next: FloatingPositionState,
    ) => {
      if (
        positionsEqual(
          lastPositionRef.current,
          next,
        )
      ) {
        return;
      }

      lastPositionRef.current = next;

      setPosition(next);
    },
    [],
  );

  // Mark measurements as unavailable.

  const markUnavailable = useCallback(
    (
      anchorHidden: boolean,
    ) => {
      const current =
        lastPositionRef.current;

      if (
        !current.ready &&
        current.anchorHidden === anchorHidden
      ) {
        return;
      }

      publish({
        ...current,

        ready: false,

        anchorHidden,
      });
    },
    [publish],
  );

  // ------------------------------------------------
  // Measure and calculate position
  // ------------------------------------------------

  const update = useCallback(() => {
    const options =
      optionsRef.current;

    if (!options.open) {
      markUnavailable(false);

      return;
    }

    const anchorElement =
      anchorRef.current;

    const floatingElement =
      floatingRef.current;

    const virtualPoint =
      options.point;

    // Context menus use a virtual point
    // rather than a physical anchor.

    if (!virtualPoint) {
      if (
        !anchorElement ||
        !isElementVisible(anchorElement)
      ) {
        markUnavailable(true);

        return;
      }
    }

    // The floating element may not be
    // mounted yet, particularly when
    // rendering through a portal.

    if (
      !floatingElement ||
      !floatingElement.isConnected ||
      floatingElement.getClientRects()
        .length === 0
    ) {
      markUnavailable(false);

      return;
    }

    const ownerDocument =
      getFloatingDocument(
        anchorElement,

        floatingElement,
      );

    if (!ownerDocument) {
      markUnavailable(false);

      return;
    }

    const viewport =
      getViewportRect(ownerDocument);

    if (
      viewport.width === 0 ||
      viewport.height === 0
    ) {
      markUnavailable(false);

      return;
    }

    // Resolve the anchor rectangle.

    const anchor = virtualPoint
      ? createPointRect(virtualPoint)
      : getElementRect(anchorElement!);

    // Optionally hide overlays whose
    // physical anchors move offscreen.

    if (
      !virtualPoint &&
      options.hideWhenAnchorOutsideViewport &&
      !intersectsViewport(
        anchor,

        viewport,
      )
    ) {
      markUnavailable(true);

      return;
    }

    // Measure the floating content.
    //
    // Consumers may supply a preferred size
    // when their content has already been
    // constrained by CSS.

    const measuredSize =
      getFloatingElementSize(
        floatingElement,
      );

    const floatingSize =
      options.preferredSize ??
      measuredSize;

    // Run the pure positioning engine.

    const result =
      computeFloatingPosition({
        anchor,

        floating: floatingSize,

        viewport,

        placement:
          options.placement,

        direction:
          options.direction,

        offset:
          options.offset,

        viewportPadding:
          options.viewportPadding,

        flip:
          options.flip,

        shift:
          options.shift,

        shiftMainAxis:
          options.shiftMainAxis,

        // Matching a zero-width virtual
        // anchor would collapse the overlay.

        matchAnchorWidth:
          options.matchAnchorWidth &&
          !virtualPoint,

        constrainSize:
          options.constrainSize,

        arrowSize:
          options.arrowSize,

        arrowPadding:
          options.arrowPadding,
      });

    publish({
      ...result,

      ready: true,

      anchorHidden: false,
    });
  }, [
    anchorRef,

    floatingRef,

    optionsRef,

    publish,

    markUnavailable,
  ]);

  // ------------------------------------------------
  // Measurement lifecycle
  // ------------------------------------------------

  useIsomorphicLayoutEffect(() => {
    if (!open) {
      markUnavailable(false);

      return;
    }

    const ownerDocument =
      getFloatingDocument(
        anchorRef.current,

        floatingRef.current,
      );

    const view =
      ownerDocument?.defaultView;

    if (
      !ownerDocument ||
      !view
    ) {
      return;
    }

    let disposed = false;

    let frameId: number | null = null;

    let observedAnchor:
      | HTMLElement
      | null = null;

    let observedFloating:
      | HTMLElement
      | null = null;

    // ----------------------------------------------
    // Frame scheduling
    // ----------------------------------------------

    function scheduleUpdate() {
      if (
        disposed ||
        frameId !== null
      ) {
        return;
      }

      frameId =
        view!.requestAnimationFrame(
          runFrame,
        );
    }

    function runFrame() {
      frameId = null;

      if (disposed) {
        return;
      }

      syncObservedElements();

      update();

      // Continue monitoring layout while
      // the overlay is open, if requested.

      if (trackLayout) {
        scheduleUpdate();
      }
    }

    // ----------------------------------------------
    // Resize observation
    // ----------------------------------------------

    const observer =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            scheduleUpdate();
          })
        : null;

    function syncObservedElements() {
      const nextAnchor =
        anchorRef.current;

      const nextFloating =
        floatingRef.current;

      if (
        observedAnchor === nextAnchor &&
        observedFloating === nextFloating
      ) {
        return;
      }

      observer?.disconnect();

      observedAnchor =
        nextAnchor;

      observedFloating =
        nextFloating;

      if (observedAnchor) {
        observer?.observe(
          observedAnchor,
        );
      }

      if (
        observedFloating &&
        observedFloating !== observedAnchor
      ) {
        observer?.observe(
          observedFloating,
        );
      }
    }

    // ----------------------------------------------
    // Event listeners
    // ----------------------------------------------

    view.addEventListener(
      'resize',

      scheduleUpdate,
    );

    // Capture scrolling from nested
    // scrollable application containers.

    view.addEventListener(
      'scroll',

      scheduleUpdate,

      {
        capture: true,

        passive: true,
      },
    );

    // Recheck positioning when returning
    // to a previously hidden document.

    ownerDocument.addEventListener(
      'visibilitychange',

      scheduleUpdate,
    );

    // Perform the initial measurement
    // before the browser paints.

    syncObservedElements();

    update();

    // Give a newly mounted portal another
    // opportunity to become measurable.

    scheduleUpdate();

    // ----------------------------------------------
    // Cleanup
    // ----------------------------------------------

    return () => {
      disposed = true;

      if (frameId !== null) {
        view.cancelAnimationFrame(
          frameId,
        );
      }

      observer?.disconnect();

      view.removeEventListener(
        'resize',

        scheduleUpdate,
      );

      view.removeEventListener(
        'scroll',

        scheduleUpdate,

        true,
      );

      ownerDocument.removeEventListener(
        'visibilitychange',

        scheduleUpdate,
      );
    };
  }, [
    open,

    anchorRef,

    floatingRef,

    trackLayout,

    update,

    markUnavailable,
  ]);

  // ------------------------------------------------
  // Recalculate when configuration changes.
  // ------------------------------------------------

  const pointX =
    point?.x;

  const pointY =
    point?.y;

  const preferredWidth =
    preferredSize?.width;

  const preferredHeight =
    preferredSize?.height;

  useIsomorphicLayoutEffect(() => {
    if (open) {
      update();
    }
  }, [
    open,

    placement,

    direction,

    offset,

    viewportPadding,

    pointX,

    pointY,

    flip,

    shift,

    shiftMainAxis,

    matchAnchorWidth,

    constrainSize,

    arrowSize,

    arrowPadding,

    preferredWidth,

    preferredHeight,

    hideWhenAnchorOutsideViewport,

    update,
  ]);

  return {
    ...position,

    ready:
      open && position.ready,

    update,
  };
}