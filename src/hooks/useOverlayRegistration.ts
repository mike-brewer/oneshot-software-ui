import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  type RefObject,
} from 'react';

import {
  useLatestRef,
} from './useLatestRef';

import {
  getOverlayManager,
} from '../overlays/getOverlayManager';

import type {
  OverlayManager,
} from '../overlays/OverlayManager';

import type {
  OverlayDismissChannel,
  OverlayDismissPolicy,
  OverlayId,
  OverlayKind,
} from '../types/overlays';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface UseOverlayRegistrationOptions {
  open: boolean;

  kind?: OverlayKind;

  elementRef: RefObject<
    HTMLElement | null
  >;

  anchorRef?: RefObject<
    HTMLElement | null
  >;

  parentId?: OverlayId | null;

  additionalRefs?: readonly RefObject<
    HTMLElement | null
  >[];

  dismissPolicy?: Partial<
    OverlayDismissPolicy
  >;

  modal?: boolean;

  ownerDocument?: Document | null;
}

export interface UseOverlayRegistrationResult {
  id: OverlayId;

  isRegistered: () => boolean;

  isTopmost: () => boolean;

  canDismiss: (
    channel: OverlayDismissChannel,
  ) => boolean;

  claimDismissal: (
    channel: OverlayDismissChannel,
    event: Event,
  ) => boolean;

  isEventInside: (
    event: Event,
  ) => boolean;

  getParentId: () => OverlayId | null;

  getStackIndex: () => number;

  getManager: () => OverlayManager | null;
}

interface ActiveRegistration {
  manager: OverlayManager;

  element: HTMLElement;

  cleanup: () => void;
}

// --------------------------------------------------
// Hook
// --------------------------------------------------

/**
 * Connects an overlay's React lifecycle
 * to its document-scoped overlay registry.
 *
 * Registration only occurs after the overlay
 * has mounted and is connected to a document.
 */
export function useOverlayRegistration({
  open,

  kind = 'floating',

  elementRef,

  anchorRef,

  parentId,

  additionalRefs = [],

  dismissPolicy,

  modal = false,

  ownerDocument,
}: UseOverlayRegistrationOptions): UseOverlayRegistrationResult {
  const reactId =
    useId();

  const id =
    `os-overlay-${reactId}`;

  const activeRegistrationRef =
    useRef<ActiveRegistration | null>(
      null,
    );

  // Store current element references so
  // registration getters never become stale.

  const elementRefRef =
    useLatestRef(elementRef);

  const anchorRefRef =
    useLatestRef(anchorRef);

  const additionalRefsRef =
    useLatestRef(additionalRefs);

  const escape =
    dismissPolicy?.escape ?? true;

  const outsidePointer =
    dismissPolicy?.outsidePointer ?? true;

  const outsideFocus =
    dismissPolicy?.outsideFocus ?? false;

  // ------------------------------------------------
  // Stable element getters
  // ------------------------------------------------

  const getElement = useCallback(
    (): HTMLElement | null => {
      return elementRefRef.current.current;
    },
    [elementRefRef],
  );

  const getAnchor = useCallback(
    (): HTMLElement | null => {
      return (
        anchorRefRef.current?.current ??
        null
      );
    },
    [anchorRefRef],
  );

  const getProtectedElements =
    useCallback(() => {
      return additionalRefsRef
        .current
        .map((ref) => ref.current);
    }, [
      additionalRefsRef,
    ]);

  // ------------------------------------------------
  // Cleanup
  // ------------------------------------------------

  const unregister =
    useCallback(() => {
      const active =
        activeRegistrationRef.current;

      activeRegistrationRef.current =
        null;

      active?.cleanup();
    }, []);

  // ------------------------------------------------
  // Registration synchronization
  // ------------------------------------------------

  /**
   * Synchronize after every committed render.
   *
   * A ref's current value can change without
   * changing the ref object's identity.
   *
   * We therefore check the actual mounted
   * element rather than depending only on
   * the ref object itself.
   */
  useIsomorphicLayoutEffect(() => {
    const element =
      getElement();

    if (
      !open ||
      !element ||
      !element.isConnected
    ) {
      unregister();

      return;
    }

    const resolvedDocument =
      ownerDocument ??
      element.ownerDocument;

    // Do not register an element in a
    // different document's manager.

    if (
      element.ownerDocument !==
      resolvedDocument
    ) {
      unregister();

      return;
    }

    const manager =
      getOverlayManager(
        resolvedDocument,
      );

    if (!manager) {
      unregister();

      return;
    }

    const registration = {
      id,

      kind,

      parentId,

      getElement,

      getAnchor,

      getProtectedElements,

      dismissPolicy: {
        escape,

        outsidePointer,

        outsideFocus,
      },

      modal,
    };

    const active =
      activeRegistrationRef.current;

    // Already registered in the same
    // document and using the same root.
    //
    // Update metadata without moving the
    // overlay to the top of the stack.

    if (
      active?.manager === manager &&
      active.element === element
    ) {
      const updated =
        manager.update(
          id,
          registration,
        );

      if (updated) {
        return;
      }
    }

    // New mount or changed portal root.

    unregister();

    const cleanup =
      manager.register(
        registration,
      );

    activeRegistrationRef.current = {
      manager,

      element,

      cleanup,
    };
  });

  // Cleanup when the hook unmounts.
  //
  // This effect is separate from the
  // synchronization effect above so ordinary
  // re-renders do not unregister the overlay.

  useIsomorphicLayoutEffect(() => {
    return unregister;
  }, [
    unregister,
  ]);

  // ------------------------------------------------
  // Manager access
  // ------------------------------------------------

  const getManager =
    useCallback(
      (): OverlayManager | null => {
        return (
          activeRegistrationRef
            .current
            ?.manager ??
          null
        );
      },
      [],
    );

  const isRegistered =
    useCallback((): boolean => {
      return (
        getManager()?.has(id) ??
        false
      );
    }, [
      getManager,
      id,
    ]);

  // ------------------------------------------------
  // Interaction queries
  // ------------------------------------------------

  const isTopmost =
    useCallback((): boolean => {
      return (
        getManager()?.isTopmost(id) ??
        false
      );
    }, [
      getManager,
      id,
    ]);

  const canDismiss =
    useCallback(
      (
        channel: OverlayDismissChannel,
      ): boolean => {
        return (
          getManager()?.canDismiss(
            id,
            channel,
          ) ??
          false
        );
      },
      [
        getManager,
        id,
      ],
    );

    const claimDismissal = useCallback(
    (
        channel: OverlayDismissChannel,
        event: Event,
    ): boolean => {
        return (
        getManager()?.claimDismissal(
            id,
            channel,
            event,
        ) ?? false
        );
    },
    [getManager, id],
    );

    const getStackIndex = useCallback(
    (): number => {
        return (
        getManager()?.getStackIndex(id) ??
        -1
        );
    },
    [getManager, id],
    );

  const isEventInside =
    useCallback(
      (event: Event): boolean => {
        return (
          getManager()?.isEventInside(
            id,
            event,
          ) ??
          false
        );
      },
      [
        getManager,
        id,
      ],
    );

  const getParentId =
    useCallback(
      (): OverlayId | null => {
        return (
          getManager()?.getParentId(id) ??
          null
        );
      },
      [
        getManager,
        id,
      ],
    );

    // ------------------------------------------------
    // Stable result
    // ------------------------------------------------

    return useMemo(
    () => ({
        id,

        isRegistered,

        isTopmost,

        canDismiss,

        claimDismissal,

        isEventInside,

        getParentId,

        getStackIndex,

        getManager,
    }),
    [
        id,

        isRegistered,

        isTopmost,

        canDismiss,

        claimDismissal,

        isEventInside,

        getParentId,

        getStackIndex,

        getManager,
    ],
    );
}