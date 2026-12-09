import {
  useCallback,
  useEffect,
  useMemo,
  type RefObject,
} from 'react';

import {
  useLatestRef,
} from './useLatestRef';

export type DismissReason =
  | 'escape'
  | 'outside-pointer'
  | 'outside-focus';

export type DismissEvent =
  | KeyboardEvent
  | PointerEvent
  | FocusEvent;

export type DismissElementRef =
  RefObject<HTMLElement | null>;

export interface DismissDetails {
  reason: DismissReason;

  event: DismissEvent;
}

export interface UseDismissOptions {
  open: boolean;

  refs: readonly DismissElementRef[];

  onDismiss: (
    details: DismissDetails,
  ) => void;

  escapeKey?: boolean;

  outsidePointer?: boolean;

  outsideFocus?: boolean;

  primaryPointerOnly?: boolean;

  preventEscapeDefault?: boolean;

  stopEscapePropagation?: boolean;

  ownerDocument?: Document;

  isTopmost?: () => boolean;

  isInside?: (
    event: Event,
  ) => boolean;

  shouldDismiss?: (
    details: DismissDetails,
  ) => boolean;

  /**
   * Final authorization before executing
   * an otherwise eligible dismissal.
   *
   * Used by the overlay manager to claim
   * each native event only once.
   */
  authorizeDismissal?: (
    details: DismissDetails,
  ) => boolean;
}

export interface UseDismissResult {
  isEventInside: (
    event: Event,
  ) => boolean;
}

// --------------------------------------------------
// DOM containment
// --------------------------------------------------

function isInsideProtectedElements(
  event: Event,

  refs: readonly DismissElementRef[],
): boolean {
  const path =
    typeof event.composedPath === 'function'
      ? event.composedPath()
      : [];

  const target = event.target;

  for (const ref of refs) {
    const element = ref.current;

    if (!element?.isConnected) {
      continue;
    }

    if (path.includes(element)) {
      return true;
    }

    const NodeConstructor =
      element.ownerDocument.defaultView?.Node;

    if (
      NodeConstructor &&
      target instanceof NodeConstructor &&
      element.contains(target)
    ) {
      return true;
    }
  }

  return false;
}

function resolveDocument(
  refs: readonly DismissElementRef[],

  ownerDocument?: Document,
): Document | undefined {
  if (ownerDocument) {
    return ownerDocument;
  }

  for (const ref of refs) {
    if (ref.current) {
      return ref.current.ownerDocument;
    }
  }

  return typeof document !== 'undefined'
    ? document
    : undefined;
}

// --------------------------------------------------
// Dismissal hook
// --------------------------------------------------

export function useDismiss({
  open,

  refs,

  onDismiss,

  escapeKey = true,

  outsidePointer = true,

  outsideFocus = false,

  primaryPointerOnly = true,

  preventEscapeDefault = true,

  stopEscapePropagation = false,

  ownerDocument,

  isTopmost,

  isInside,

  shouldDismiss,

  authorizeDismissal,
}: UseDismissOptions): UseDismissResult {
  const refsRef =
    useLatestRef(refs);

  const optionsRef =
    useLatestRef({
      open,

      onDismiss,

      primaryPointerOnly,

      preventEscapeDefault,

      stopEscapePropagation,

      isTopmost,

      isInside,

      shouldDismiss,

      authorizeDismissal,
    });

  // ----------------------------------------------
  // Containment
  // ----------------------------------------------

  const isEventInside = useCallback(
    (event: Event): boolean => {
      if (
        optionsRef.current.isInside?.(event)
      ) {
        return true;
      }

      return isInsideProtectedElements(
        event,
        refsRef.current,
      );
    },
    [optionsRef, refsRef],
  );

  // ----------------------------------------------
  // Dismissal eligibility
  // ----------------------------------------------

  const canDismiss = useCallback(
    (details: DismissDetails): boolean => {
      const options =
        optionsRef.current;

      if (
        !options.open ||
        details.event.defaultPrevented
      ) {
        return false;
      }

      if (
        options.isTopmost &&
        !options.isTopmost()
      ) {
        return false;
      }

      if (
        options.shouldDismiss &&
        !options.shouldDismiss(details)
      ) {
        return false;
      }

      // Authorization must occur only
      // after all other predicates pass.

      if (
        options.authorizeDismissal &&
        !options.authorizeDismissal(details)
      ) {
        return false;
      }

      return true;
    },
    [optionsRef],
  );

  // ----------------------------------------------
  // Document listeners
  // ----------------------------------------------

  useEffect(() => {
    if (!open) {
      return;
    }

    const doc = resolveDocument(
      refsRef.current,
      ownerDocument,
    );

    if (!doc) {
      return;
    }

    function hasMountedElement(): boolean {
      return refsRef.current.some(
        (ref) => ref.current?.isConnected,
      );
    }

    function handleKeyDown(
      event: KeyboardEvent,
    ) {
      if (
        event.key !== 'Escape' ||
        event.isComposing ||
        event.repeat ||
        !hasMountedElement()
      ) {
        return;
      }

      const details: DismissDetails = {
        reason: 'escape',
        event,
      };

      if (!canDismiss(details)) {
        return;
      }

      const options =
        optionsRef.current;

      if (options.preventEscapeDefault) {
        event.preventDefault();
      }

      if (options.stopEscapePropagation) {
        event.stopPropagation();
      }

      options.onDismiss(details);
    }

    function handlePointerDown(
      event: PointerEvent,
    ) {
      const options =
        optionsRef.current;

      if (
        options.primaryPointerOnly &&
        (
          event.button !== 0 ||
          !event.isPrimary
        )
      ) {
        return;
      }

      if (
        !hasMountedElement() ||
        isEventInside(event)
      ) {
        return;
      }

      const details: DismissDetails = {
        reason: 'outside-pointer',
        event,
      };

      if (canDismiss(details)) {
        optionsRef.current.onDismiss(
          details,
        );
      }
    }

    function handleFocusIn(
      event: FocusEvent,
    ) {
      if (
        !hasMountedElement() ||
        isEventInside(event)
      ) {
        return;
      }

      const details: DismissDetails = {
        reason: 'outside-focus',
        event,
      };

      if (canDismiss(details)) {
        optionsRef.current.onDismiss(
          details,
        );
      }
    }

    if (escapeKey) {
      doc.addEventListener(
        'keydown',
        handleKeyDown,
      );
    }

    if (outsidePointer) {
      doc.addEventListener(
        'pointerdown',
        handlePointerDown,
        true,
      );
    }

    if (outsideFocus) {
      doc.addEventListener(
        'focusin',
        handleFocusIn,
      );
    }

    return () => {
      if (escapeKey) {
        doc.removeEventListener(
          'keydown',
          handleKeyDown,
        );
      }

      if (outsidePointer) {
        doc.removeEventListener(
          'pointerdown',
          handlePointerDown,
          true,
        );
      }

      if (outsideFocus) {
        doc.removeEventListener(
          'focusin',
          handleFocusIn,
        );
      }
    };
  }, [
    open,

    ownerDocument,

    escapeKey,

    outsidePointer,

    outsideFocus,

    refsRef,

    optionsRef,

    canDismiss,

    isEventInside,
  ]);

  return useMemo(
    () => ({
      isEventInside,
    }),
    [isEventInside],
  );
}