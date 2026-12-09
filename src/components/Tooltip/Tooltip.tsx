import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type HTMLAttributes,
  type PointerEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

import { classNames } from '../../utils/classNames';
import { composeEventHandlers } from '../../utils/composeEventHandlers';

import { useMergedRefs } from '../../hooks/useMergedRefs';
import { useTimeout } from '../../hooks/useTimeout';

import { FloatingOverlay } from '../../primitives/FloatingOverlay';

import type {
  FloatingPlacement,
} from '../../types/overlays';

import './Tooltip.scss';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export type TooltipPlacement = FloatingPlacement;

interface TooltipTriggerProps {
  'aria-describedby'?: string;
  title?: string;
  tooltip?: ReactNode;
}

export interface TooltipProps
  extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children' | 'content'
  > {
  children: ReactElement<TooltipTriggerProps>;

  content: ReactNode;

  placement?: TooltipPlacement;

  delay?: number;

  closeDelay?: number;

  offset?: number;

  disabled?: boolean;

  maxWidth?: number;

  showArrow?: boolean;

  contentClassName?: string;

  contentStyle?: CSSProperties;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function mergeDescriptionIds(
  ...values: Array<string | undefined>
): string | undefined {
  const ids = new Set<string>();

  for (const value of values) {
    if (!value) {
      continue;
    }

    for (const id of value.split(/\s+/)) {
      if (id) {
        ids.add(id);
      }
    }
  }

  return ids.size > 0
    ? Array.from(ids).join(' ')
    : undefined;
}

function normalizeDelay(
  value: number,
  fallback: number,
): number {
  return Number.isFinite(value)
    ? Math.max(0, value)
    : fallback;
}

function isWithin(
  container: HTMLElement,
  target: EventTarget | null,
): boolean {
  const NodeConstructor =
    container.ownerDocument.defaultView?.Node;

  return (
    NodeConstructor !== undefined &&
    target instanceof NodeConstructor &&
    container.contains(target)
  );
}

function isHoverPointer(
  event: PointerEvent<HTMLElement>,
): boolean {
  return (
    event.pointerType === 'mouse' ||
    event.pointerType === 'pen'
  );
}


function supportsIntegratedTooltip(
  element: ReactElement<TooltipTriggerProps>,
): boolean {
  const type = element.type;

  if (
    typeof type !== 'function' &&
    (typeof type !== 'object' || type === null)
  ) {
    return false;
  }

  const component = type as {
    displayName?: string;
  };

  return (
    component.displayName === 'Button' ||
    component.displayName === 'IconButton'
  );
}

// --------------------------------------------------
// Tooltip
// --------------------------------------------------

export const Tooltip = forwardRef<
  HTMLSpanElement,
  TooltipProps
>(function Tooltip(
  {
    children,
    content,

    placement = 'top',

    delay = 400,
    closeDelay = 120,
    offset = 8,

    disabled = false,

    maxWidth = 260,
    showArrow = true,

    className,
    contentClassName,
    contentStyle,

    onPointerEnter,
    onPointerLeave,
    onPointerDown,

    onFocus,
    onBlur,

    ...props
  },

  forwardedRef,
) {
  // ----------------------------------------------
  // Refs and state
  // ----------------------------------------------

  const tooltipId = useId();

  const anchorRef =
    useRef<HTMLSpanElement>(null);

  const mergedRef = useMergedRefs(
    anchorRef,
    forwardedRef,
  );

  const [open, setOpen] =
    useState(false);

  const triggerHoveredRef =
    useRef(false);

  const triggerFocusedRef =
    useRef(false);

  const overlayHoveredRef =
    useRef(false);

  /**
   * Prevent reopening after explicit dismissal
   * until the current interaction has ended.
   */
  const suppressedRef =
    useRef(false);

  const enabled =
    !disabled &&
    content !== null &&
    content !== undefined &&
    content !== false &&
    content !== '';

  const isOpen =
    enabled && open;

  const safeDelay =
    normalizeDelay(delay, 400);

  const safeCloseDelay =
    normalizeDelay(closeDelay, 120);

  // ----------------------------------------------
  // Interaction helpers
  // ----------------------------------------------

  function hasActiveInteraction(): boolean {
    return (
      triggerHoveredRef.current ||
      triggerFocusedRef.current ||
      overlayHoveredRef.current
    );
  }

  function releaseSuppressionIfIdle() {
    if (!hasActiveInteraction()) {
      suppressedRef.current = false;
    }
  }

  // ----------------------------------------------
  // Shared timers — Part 2
  // ----------------------------------------------

  const openTimer = useTimeout(
    () => {
      if (
        enabled &&
        !suppressedRef.current &&
        (
          triggerHoveredRef.current ||
          triggerFocusedRef.current
        )
      ) {
        setOpen(true);
      }
    },

    safeDelay,
  );

  const closeTimer = useTimeout(
    () => {
      if (!hasActiveInteraction()) {
        setOpen(false);

        releaseSuppressionIfIdle();
      }
    },

    safeCloseDelay,
  );

  // ----------------------------------------------
  // Opening and closing
  // ----------------------------------------------

  function requestOpen(
    immediate = false,
  ) {
    closeTimer.clear();

    if (
      !enabled ||
      suppressedRef.current
    ) {
      return;
    }

    if (isOpen) {
      openTimer.clear();
      return;
    }

    if (
      immediate ||
      safeDelay === 0
    ) {
      openTimer.clear();

      setOpen(true);

      return;
    }

    if (!openTimer.isPending()) {
      openTimer.start();
    }
  }

  function requestClose() {
    if (
      !triggerHoveredRef.current &&
      !triggerFocusedRef.current
    ) {
      openTimer.clear();
    }

    if (hasActiveInteraction()) {
      closeTimer.clear();

      return;
    }

    releaseSuppressionIfIdle();

    if (safeCloseDelay === 0) {
      closeTimer.clear();

      setOpen(false);

      return;
    }

    closeTimer.start();
  }

  function dismissImmediately(
    suppressReopening = true,
  ) {
    openTimer.clear();
    closeTimer.clear();

    // The overlay will unmount, so it is
    // no longer participating in hover state.

    overlayHoveredRef.current = false;

    suppressedRef.current =
      suppressReopening &&
      (
        triggerHoveredRef.current ||
        triggerFocusedRef.current
      );

    setOpen(false);
  }

  // ----------------------------------------------
  // Trigger interactions
  // ----------------------------------------------

  function handleTriggerPointerEnter(
    event: PointerEvent<HTMLSpanElement>,
  ) {
    if (!isHoverPointer(event)) {
        return;
    }

    // A new pointer entry is a new interaction.
    // Explicit dismissal should not suppress
    // future independent hover interactions.

    if (!triggerHoveredRef.current) {
        suppressedRef.current = false;
    }

    triggerHoveredRef.current = true;

    closeTimer.clear();

    requestOpen();
  }

  function handleTriggerPointerLeave(
    event: PointerEvent<HTMLSpanElement>,
  ) {
    if (!isHoverPointer(event)) {
      return;
    }

    triggerHoveredRef.current = false;

    requestClose();
  }

  function handleTriggerPointerDown(
    event: PointerEvent<HTMLSpanElement>,
  ) {
    if (!enabled) {
      return;
    }

    dismissImmediately(true);

    // A pointer press can be followed by
    // a focus event on the trigger.
    //
    // Prevent that focus event from immediately
    // reopening the dismissed tooltip.

    suppressedRef.current = true;

    // Touch pointers do not participate in
    // our hover interaction.

    if (event.pointerType === 'touch') {
      triggerHoveredRef.current = false;
    }

    if (
        !enabled ||
        event.button !== 0 ||
        !event.isPrimary
    ) {
        return;
    }
  }

  function handleTriggerFocus(
    event: FocusEvent<HTMLSpanElement>,
    ) {
    if (
        isWithin(
        event.currentTarget,
        event.relatedTarget,
        )
    ) {
        return;
    }

    // A fresh keyboard-visible focus interaction
    // should not inherit suppression from a
    // previous touch or pointer interaction.

    const target = event.target;

    if (
        !triggerHoveredRef.current &&
        !triggerFocusedRef.current &&
        !overlayHoveredRef.current &&
        target.matches(':focus-visible')
    ) {
        suppressedRef.current = false;
    }

    triggerFocusedRef.current = true;

    requestOpen(true);
  }

  function handleTriggerBlur(
    event: FocusEvent<HTMLSpanElement>,
  ) {
    // Focus remains within the trigger.

    if (
      isWithin(
        event.currentTarget,
        event.relatedTarget,
      )
    ) {
      return;
    }

    triggerFocusedRef.current = false;

    requestClose();
  }

  // ----------------------------------------------
  // Tooltip content interactions
  // ----------------------------------------------

  function handleOverlayPointerEnter(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (!isHoverPointer(event)) {
      return;
    }

    overlayHoveredRef.current = true;

    closeTimer.clear();
  }

  function handleOverlayPointerLeave(
    event: PointerEvent<HTMLDivElement>,
  ) {
    if (!isHoverPointer(event)) {
      return;
    }

    overlayHoveredRef.current = false;

    requestClose();
  }

  // ----------------------------------------------
  // Disabled/content lifecycle
  // ----------------------------------------------

  useIsomorphicLayoutEffect(() => {
    if (!enabled) {
      openTimer.clear();
      closeTimer.clear();

      overlayHoveredRef.current = false;

      suppressedRef.current =
        triggerHoveredRef.current ||
        triggerFocusedRef.current;

      setOpen(false);
    }
  }, [
    enabled,
    openTimer,
    closeTimer,
  ]);

  // Both useTimeout instances already
  // handle cleanup when Tooltip unmounts.

  // ----------------------------------------------
  // Trigger accessibility
  // ----------------------------------------------

  const describedBy =
    mergeDescriptionIds(
      children.props['aria-describedby'],

      isOpen
        ? tooltipId
        : undefined,
    );

  const trigger = cloneElement(children, {
    'aria-describedby': describedBy,

    ...(enabled && typeof children.type === 'string'
        ? { title: undefined }
        : {}),

    ...(enabled && supportsIntegratedTooltip(children)
        ? {
            tooltip: false,
            title: undefined,
        }
        : {}),
    });

  // ----------------------------------------------
  // Class names
  // ----------------------------------------------

  const triggerClasses = classNames(
    'os-tooltip-trigger',

    disabled &&
      'os-tooltip-trigger--disabled',

    className,
  );

  const overlayClasses = classNames(
    'os-tooltip',

    contentClassName,
  );

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <>
      <span
        {...props}
        ref={mergedRef}
        className={triggerClasses}

        onPointerEnter={composeEventHandlers(
          onPointerEnter,
          handleTriggerPointerEnter,
        )}

        onPointerLeave={composeEventHandlers(
          onPointerLeave,
          handleTriggerPointerLeave,
        )}

        onPointerDown={composeEventHandlers(
          onPointerDown,
          handleTriggerPointerDown,
        )}

        onFocus={composeEventHandlers(
          onFocus,
          handleTriggerFocus,
        )}

        onBlur={composeEventHandlers(
          onBlur,
          handleTriggerBlur,
        )}
      >
        {trigger}
      </span>

      <FloatingOverlay
        id={tooltipId}
        role="tooltip"

        open={isOpen}

        anchorRef={anchorRef}

        variant="tooltip"

        placement={placement}

        offset={offset}

        maxWidth={maxWidth}

        flip
        shift

        shiftMainAxis={false}

        constrainSize

        scrollable={false}

        showArrow={showArrow}

        arrowSize={8}
        arrowPadding={6}

        hideArrowWhenOffCenter

        hideWhenAnchorOutsideViewport

        dismissWhenAnchorHidden

        onAnchorHidden={() => {
            triggerHoveredRef.current = false;
            triggerFocusedRef.current = false;
            overlayHoveredRef.current = false;

            dismissImmediately(false);
        }}

        escapeKey

        outsidePointer={false}
        outsideFocus={false}

        preventEscapeDefault

        onDismiss={() => {
          dismissImmediately(true);
        }}

        onPointerEnter={
          handleOverlayPointerEnter
        }

        onPointerLeave={
          handleOverlayPointerLeave
        }

        className={overlayClasses}

        style={contentStyle}
      >
        {content}
      </FloatingOverlay>
    </>
  );
});

Tooltip.displayName = 'Tooltip';