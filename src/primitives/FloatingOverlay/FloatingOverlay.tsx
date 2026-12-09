import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from 'react';

import { createPortal } from 'react-dom';

import {
  classNames,
} from '../../utils/classNames';

import {
  getOverlayRoot,
} from '../../utils/getOverlayRoot';

import {
  getViewportRect,
} from '../../utils/floatingDom';

import {
  useMergedRefs,
} from '../../hooks/useMergedRefs';

import {
  useLatestRef,
} from '../../hooks/useLatestRef';

import {
  useFloatingPosition,
} from '../../hooks/useFloatingPosition';

import {
  useOverlayRegistration,
} from '../../hooks/useOverlayRegistration';

import {
  useDismiss,
  type DismissDetails,
  type DismissElementRef,
} from '../../hooks/useDismiss';

import type {
  FloatingDirection,
  FloatingPlacement,
  FloatingPoint,
  FloatingSize,
  OverlayId,
  OverlayKind,
} from '../../types/overlays';

import {
  FloatingOverlayArrow,
} from './FloatingOverlayArrow';

import './FloatingOverlay.scss';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export type FloatingOverlayVariant =
  | 'default'
  | 'menu'
  | 'select'
  | 'tooltip'
  | 'popover';

export interface FloatingOverlayProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children'
  > {
  children?: ReactNode;

  open: boolean;

  anchorRef: RefObject<
    HTMLElement | null
  >;

  point?: FloatingPoint | null;

  variant?: FloatingOverlayVariant;

  placement?: FloatingPlacement;

  direction?: FloatingDirection;

  offset?: number;

  viewportPadding?: number;

  flip?: boolean;

  shift?: boolean;

  shiftMainAxis?: boolean;

  matchAnchorWidth?: boolean;

  constrainSize?: boolean;

  minWidth?: number;

  maxWidth?: number;

  maxHeight?: number;

  scrollable?: boolean;

  showArrow?: boolean;

  arrowSize?: number;

  arrowPadding?: number;

  hideArrowWhenOffCenter?: boolean;

  trackLayout?: boolean;

  hideWhenAnchorOutsideViewport?: boolean;

  dismissWhenAnchorHidden?: boolean;

  onAnchorHidden?: () => void;

  onDismiss?: (
    details: DismissDetails,
  ) => void;

  escapeKey?: boolean;

  outsidePointer?: boolean;

  outsideFocus?: boolean;

  primaryPointerOnly?: boolean;

  preventEscapeDefault?: boolean;

  stopEscapePropagation?: boolean;

  additionalDismissRefs?:
    readonly DismissElementRef[];

  isTopmost?: () => boolean;

  isInside?: (
    event: Event,
  ) => boolean;

  shouldDismiss?: (
    details: DismissDetails,
  ) => boolean;

  portalContainer?:
    | HTMLElement
    | null;

  contentClassName?: string;

  contentStyle?: CSSProperties;

  onReadyChange?: (
    ready: boolean,
  ) => void;

  /**
   * undefined: infer parent from the DOM.
   * null: register as a root overlay.
   * string: explicitly identify the parent.
   */
  parentId?: OverlayId | null;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function normalizeDimension(
  value: number | undefined,
): number | undefined {
  if (
    value === undefined ||
    !Number.isFinite(value)
  ) {
    return undefined;
  }

  return Math.max(0, value);
}

function sizesEqual(
  previous: FloatingSize | undefined,
  next: FloatingSize,
): boolean {
  return (
    previous !== undefined &&
    previous.width === next.width &&
    previous.height === next.height
  );
}

function getOverlayKind(
  variant: FloatingOverlayVariant,
): OverlayKind {
  return variant === 'default'
    ? 'floating'
    : variant;
}

// --------------------------------------------------
// FloatingOverlay
// --------------------------------------------------

export const FloatingOverlay =
  forwardRef<
    HTMLDivElement,
    FloatingOverlayProps
  >(function FloatingOverlay(
    {
      children,
      open,
      anchorRef,
      point = null,

      variant = 'default',
      placement = 'bottom-start',
      direction = 'ltr',

      offset = 8,
      viewportPadding = 8,

      flip = true,
      shift = true,
      shiftMainAxis = false,

      matchAnchorWidth = false,
      constrainSize = true,

      minWidth,
      maxWidth,
      maxHeight,

      scrollable = false,

      showArrow = false,
      arrowSize = 8,
      arrowPadding = 6,
      hideArrowWhenOffCenter = true,

      trackLayout = true,
      hideWhenAnchorOutsideViewport = true,
      dismissWhenAnchorHidden = false,

      onAnchorHidden,
      onDismiss,

      escapeKey = true,
      outsidePointer = true,
      outsideFocus = false,

      primaryPointerOnly = true,
      preventEscapeDefault = true,
      stopEscapePropagation = false,

      additionalDismissRefs = [],

      isTopmost,
      isInside,
      shouldDismiss,

      portalContainer,

      contentClassName,
      contentStyle,

      onReadyChange,

      parentId,

      className,
      style,

      ...props
    },

    forwardedRef,
  ) {
    // ----------------------------------------------
    // Element refs
    // ----------------------------------------------

    const floatingRef =
      useRef<HTMLDivElement>(null);

    const contentRef =
      useRef<HTMLDivElement>(null);

    const mergedRef = useMergedRefs(
      floatingRef,
      forwardedRef,
    );

    // ----------------------------------------------
    // Portal resolution — Part 7B
    // ----------------------------------------------

    const [
      resolvedContainer,
      setResolvedContainer,
    ] = useState<HTMLElement | null>(
      null,
    );

    useIsomorphicLayoutEffect(() => {
      if (!open) {
        setResolvedContainer(null);
        return;
      }

      if (typeof document === 'undefined') {
        return;
      }

      const container = getOverlayRoot(
        anchorRef.current,
        {
          container: portalContainer,
        },
      );

      setResolvedContainer(container);
    });

    // ----------------------------------------------
    // Preferred dimensions — Part 6
    // ----------------------------------------------

    const [
      preferredSize,
      setPreferredSize,
    ] = useState<
      FloatingSize | undefined
    >(undefined);

    const safeMinWidth =
      normalizeDimension(minWidth);

    const safeMaxWidth =
      normalizeDimension(maxWidth);

    const safeMaxHeight =
      normalizeDimension(maxHeight);

    const safeViewportPadding =
      normalizeDimension(
        viewportPadding,
      ) ?? 8;

    const shouldMatchWidth =
      matchAnchorWidth &&
      point === null;

    const measurementOptionsRef =
      useLatestRef({
        safeMinWidth,
        safeMaxWidth,
        safeMaxHeight,
        safeViewportPadding,
        shouldMatchWidth,
      });

    const measurePreferredSize =
      useCallback(() => {
        const element =
          floatingRef.current;

        if (
          !element?.isConnected ||
          element.getClientRects().length === 0
        ) {
          return;
        }

        const options =
          measurementOptionsRef.current;

        const viewport =
          getViewportRect(
            element.ownerDocument,
          );

        const viewportWidth =
          Math.max(
            0,

            viewport.width -
              options.safeViewportPadding * 2,
          );

        const widthLimit =
          Math.min(
            options.safeMaxWidth ??
              Infinity,

            viewportWidth,
          );

        const anchorWidth =
          anchorRef.current
            ?.getBoundingClientRect()
            .width ?? 0;

        const minimumWidth =
          Math.min(
            options.safeMinWidth ?? 0,
            widthLimit,
          );

        // Temporarily remove collision-based
        // dimensions to measure natural size.

        const properties = [
          'width',
          'height',
          'min-width',
          'max-width',
          'max-height',
        ] as const;

        const previousStyles =
          properties.map((property) => ({
            property,

            value:
              element.style.getPropertyValue(
                property,
              ),

            priority:
              element.style.getPropertyPriority(
                property,
              ),
          }));

        let measured: FloatingSize;

        try {
          element.style.setProperty(
            'width',

            options.shouldMatchWidth
              ? `${Math.min(
                  anchorWidth,
                  widthLimit,
                )}px`
              : 'max-content',
          );

          element.style.setProperty(
            'height',
            'auto',
          );

          element.style.setProperty(
            'min-width',

            options.shouldMatchWidth
              ? '0px'
              : `${minimumWidth}px`,
          );

          element.style.setProperty(
            'max-width',
            `${widthLimit}px`,
          );

          element.style.setProperty(
            'max-height',

            options.safeMaxHeight !== undefined
              ? `${options.safeMaxHeight}px`
              : 'none',
          );

          const rect = element.getBoundingClientRect();

          measured = {
            width: Math.ceil(rect.width),
            height: Math.ceil(rect.height),
          };
        } finally {
          for (const previous of previousStyles) {
            if (previous.value) {
              element.style.setProperty(
                previous.property,
                previous.value,
                previous.priority,
              );
            } else {
              element.style.removeProperty(
                previous.property,
              );
            }
          }
        }

        setPreferredSize((previous) =>
          sizesEqual(previous, measured)
            ? previous
            : measured,
        );
      }, [
        anchorRef,
        measurementOptionsRef,
      ]);

    // ----------------------------------------------
    // Positioning — Part 5
    // ----------------------------------------------

    const position = useFloatingPosition({
      open:
        open &&
        resolvedContainer !== null,

      anchorRef,
      floatingRef,
      point,

      placement,
      direction,

      offset,

      viewportPadding:
        safeViewportPadding,

      flip,
      shift,
      shiftMainAxis,

      // Width matching is handled by
      // preferred-size measurement.

      matchAnchorWidth: false,

      constrainSize,

      arrowSize,
      arrowPadding,

      preferredSize,

      trackLayout,

      hideWhenAnchorOutsideViewport,
    });

    // ----------------------------------------------
    // Preferred-size observation
    // ----------------------------------------------

    useIsomorphicLayoutEffect(() => {
      if (
        !open ||
        !resolvedContainer
      ) {
        setPreferredSize(undefined);
        return;
      }

      const element =
        floatingRef.current;

      const content =
        contentRef.current;

      if (!element) {
        return;
      }

      const view =
        element.ownerDocument.defaultView;

      if (!view) {
        return;
      }

      let disposed = false;

      let frameId: number | null = null;

      function scheduleMeasurement() {
        if (
          disposed ||
          frameId !== null
        ) {
          return;
        }

        frameId =
          view!.requestAnimationFrame(() => {
            frameId = null;

            if (!disposed) {
              measurePreferredSize();
            }
          });
      }

      measurePreferredSize();

      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(
              scheduleMeasurement,
            )
          : null;

      if (content) {
        resizeObserver?.observe(content);
      }

      if (anchorRef.current) {
        resizeObserver?.observe(
          anchorRef.current,
        );
      }

      const mutationObserver =
        typeof MutationObserver !== 'undefined'
          ? new MutationObserver(
              scheduleMeasurement,
            )
          : null;

      if (content) {
        mutationObserver?.observe(
          content,
          {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
          },
        );
      }

      view.addEventListener(
        'resize',
        scheduleMeasurement,
      );

      return () => {
        disposed = true;

        if (frameId !== null) {
          view.cancelAnimationFrame(
            frameId,
          );
        }

        resizeObserver?.disconnect();

        mutationObserver?.disconnect();

        view.removeEventListener(
          'resize',
          scheduleMeasurement,
        );
      };
    }, [
      open,
      resolvedContainer,
      anchorRef,
      measurePreferredSize,
    ]);

    // Re-measure when sizing preferences
    // or anchor dimensions change.

    useIsomorphicLayoutEffect(() => {
      if (
        open &&
        resolvedContainer
      ) {
        measurePreferredSize();
      }
    }, [
      open,
      resolvedContainer,

      safeMinWidth,
      safeMaxWidth,
      safeMaxHeight,
      safeViewportPadding,

      shouldMatchWidth,
      constrainSize,

      position.anchorWidth,

      measurePreferredSize,
    ]);

    // ----------------------------------------------
    // Ready state
    // ----------------------------------------------

    const ready =
      open &&
      position.ready &&
      preferredSize !== undefined &&
      !position.anchorHidden &&
      (
        !constrainSize ||
        (
          position.availableWidth > 0 &&
          position.availableHeight > 0
        )
      );

    // ----------------------------------------------
    // Overlay registration — Part 7C
    // ----------------------------------------------

    const registration =
      useOverlayRegistration({
        open: ready,

        kind:
          getOverlayKind(variant),

        elementRef:
          floatingRef,

        anchorRef,

        parentId,

        additionalRefs:
          additionalDismissRefs,

        ownerDocument:
          resolvedContainer?.ownerDocument,

        dismissPolicy: {
          escape:
            onDismiss !== undefined &&
            escapeKey,

          outsidePointer:
            onDismiss !== undefined &&
            outsidePointer,

          outsideFocus:
            onDismiss !== undefined &&
            outsideFocus,
        },

        modal: false,
      });

    // ----------------------------------------------
    // Visual stacking
    // ----------------------------------------------

    const subscribeToStack =
      useCallback(
        (listener: () => void) => {
          const manager =
            registration.getManager();

          return (
            manager?.subscribe(listener) ??
            (() => {})
          );
        },
        [
          registration,
          ready,
          resolvedContainer,
        ],
      );

    const stackIndex =
      useSyncExternalStore(
        subscribeToStack,

        registration.getStackIndex,

        () => -1,
      );

    // ----------------------------------------------
    // Dismissal — Parts 3 and 7C
    // ----------------------------------------------

    const dismissRefs = useMemo(
      () => [
        anchorRef,
        floatingRef,
        ...additionalDismissRefs,
      ],
      [
        anchorRef,
        additionalDismissRefs,
      ],
    );

    useDismiss({
      open:
        ready &&
        onDismiss !== undefined,

      refs: dismissRefs,

      onDismiss: (details) => {
        onDismiss?.(details);
      },

      escapeKey,
      outsidePointer,
      outsideFocus,

      primaryPointerOnly,
      preventEscapeDefault,
      stopEscapePropagation,

      ownerDocument:
        resolvedContainer?.ownerDocument,

      // Retain consumer-defined eligibility
      // restrictions, if supplied.

      isTopmost,

      // Protect logical descendants even
      // when they use separate portals.

      isInside: (event) => {
        return (
          registration.isEventInside(event) ||
          isInside?.(event) === true
        );
      },

      shouldDismiss,

      // Final event arbitration.
      //
      // Do not use registration.isTopmost()
      // here because eligibility differs
      // between dismissal channels.

      authorizeDismissal: ({
        reason,
        event,
      }) => {
        return registration.claimDismissal(
          reason,
          event,
        );
      },
    });

    // ----------------------------------------------
    // Anchor visibility
    // ----------------------------------------------

    const onAnchorHiddenRef =
      useLatestRef(onAnchorHidden);

    const reportedHiddenRef =
      useRef(false);

    useEffect(() => {
      if (
        !open ||
        !position.anchorHidden
      ) {
        reportedHiddenRef.current = false;
        return;
      }

      if (
        dismissWhenAnchorHidden &&
        !reportedHiddenRef.current
      ) {
        reportedHiddenRef.current = true;

        onAnchorHiddenRef.current?.();
      }
    }, [
      open,
      position.anchorHidden,
      dismissWhenAnchorHidden,
      onAnchorHiddenRef,
    ]);

    // ----------------------------------------------
    // Ready state notifications
    // ----------------------------------------------

    const onReadyChangeRef =
      useLatestRef(onReadyChange);

    const previousReadyRef =
      useRef(false);

    useIsomorphicLayoutEffect(() => {
      if (
        previousReadyRef.current === ready
      ) {
        return;
      }

      previousReadyRef.current = ready;

      onReadyChangeRef.current?.(ready);
    }, [
      ready,
      onReadyChangeRef,
    ]);

    // ----------------------------------------------
    // Render preparation
    // ----------------------------------------------

    if (
      !open ||
      !resolvedContainer
    ) {
      return null;
    }

    const classes = classNames(
      'os-floating-overlay',

      `os-floating-overlay--${variant}`,

      scrollable &&
        'os-floating-overlay--scrollable',

      ready &&
        'os-floating-overlay--ready',

      className,
    );

    const contentClasses =
      classNames(
        'os-floating-overlay__content',
        contentClassName,
      );

    const resolvedWidthLimit =
      constrainSize &&
      position.ready
        ? Math.min(
            safeMaxWidth ?? Infinity,
            position.availableWidth,
          )
        : safeMaxWidth;

    const resolvedHeightLimit =
      constrainSize &&
      position.ready
        ? Math.min(
            safeMaxHeight ?? Infinity,
            position.availableHeight,
          )
        : safeMaxHeight;

    const resolvedMinWidth =
      safeMinWidth !== undefined
        ? Math.min(
            safeMinWidth,
            resolvedWidthLimit ?? Infinity,
            preferredSize?.width ?? Infinity,
          )
        : undefined;

    // Preserve the Part 6 sizing adjustment.
    //
    // Managed overlays use a shared z-index
    // baseline plus their logical stack rank.

    const overlayStyle = {
      ...style,

      position: 'fixed',

      left: position.x,
      top: position.y,

      width:
        position.ready &&
        preferredSize
          ? position.width
          : undefined,

      // Keep scrollable content dimensions
      // consistent with the positioning engine.
      //
      // Non-scrollable content retains its
      // natural rendered height.

      height:
        scrollable &&
        constrainSize &&
        position.ready &&
        preferredSize
          ? position.height
          : undefined,

      minWidth:
        shouldMatchWidth
          ? 0
          : resolvedMinWidth,

      maxWidth:
        resolvedWidthLimit,

      maxHeight:
        resolvedHeightLimit,

      visibility:
        ready
          ? 'visible'
          : 'hidden',

      pointerEvents:
        ready
          ? style?.pointerEvents
          : 'none',

      zIndex:
        stackIndex >= 0
          ? `calc(var(--os-z-menu) + ${stackIndex})`
          : style?.zIndex,

      '--os-overlay-viewport-padding':
        `${safeViewportPadding}px`,
    } as CSSProperties;

    // ----------------------------------------------
    // Portal rendering
    // ----------------------------------------------

    return createPortal(
      <div
        {...props}
        ref={mergedRef}
        className={classes}
        style={overlayStyle}
        dir={direction}
        data-side={position.side}
        data-placement={position.placement}
        data-ready={ready ? 'true' : 'false'}
        data-overlay-id={registration.id}
        data-overlay-stack-index={stackIndex}
        aria-hidden={
          ready
            ? props['aria-hidden']
            : true
        }
      >
        <div
          className="os-floating-overlay__viewport"
        >
          <div
            ref={contentRef}
            className={contentClasses}
            style={contentStyle}
          >
            {children}
          </div>
        </div>

        {showArrow && ready && (
          <FloatingOverlayArrow
            side={position.side}
            position={position.arrow}
            size={arrowSize}
            hideWhenOffCenter={
              hideArrowWhenOffCenter
            }
          />
        )}
      </div>,

      resolvedContainer,
    );
  });

FloatingOverlay.displayName =
  'FloatingOverlay';