import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  useLatestRef,
} from './useLatestRef';

import {
  getOverlayManager,
} from '../overlays/getOverlayManager';

import {
  getOverlayRoot,
} from '../utils/getOverlayRoot';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface UseToastPortalOptions {
  portalContainer?: HTMLElement | null;
}

export interface UseToastPortalResult {
  host: HTMLDivElement | null;

  revision: number;
}

// --------------------------------------------------
// Hook
// --------------------------------------------------

/**
 * Maintains a stable React portal host.
 *
 * The host moves between document-level and
 * modal-level roots without changing the
 * container passed to React.createPortal().
 */
export function useToastPortal({
  portalContainer,
}: UseToastPortalOptions = {}): UseToastPortalResult {
  const [host, setHost] =
    useState<HTMLDivElement | null>(null);

  const [revision, setRevision] =
    useState(0);

  const containerRef =
    useLatestRef(portalContainer);

  const syncRef =
    useRef<(() => void) | null>(null);

  // ----------------------------------------------
  // Create the stable host
  // ----------------------------------------------

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const doc =
      containerRef.current
        ?.ownerDocument ??
      document;

    const manager =
      getOverlayManager(doc);

    const element =
      doc.createElement('div');

    element.setAttribute(
      'data-os-toast-host',
      '',
    );

    element.style.display =
      'contents';

    let disposed = false;

    // --------------------------------------------
    // Portal destination synchronization
    // --------------------------------------------

    function synchronizeContainer() {
      if (disposed) {
        return;
      }

      const activeModal =
        manager?.getActiveModalElement() ??
        null;

      const configuredContainer =
        containerRef.current;

      const requestedContainer =
        configuredContainer?.closest(
            'dialog:not([open])',
        )
            ? null
            : configuredContainer;

      const destination = getOverlayRoot(
        activeModal,
        {
          ownerDocument: doc,

          container:
            requestedContainer,
        },
      );

      // The host must remain in its
      // original document.

      if (
        destination.ownerDocument !== doc ||
        element.contains(destination)
      ) {
        return;
      }

      if (
        element.parentElement === destination
      ) {
        return;
      }

      const wasMounted =
        element.parentElement !== null;

      destination.appendChild(element);

      // Existing Toast instances stay mounted.
      //
      // Increment the revision so they can
      // clear stale hover/focus pause states.

      if (wasMounted) {
        setRevision(
          (previous) => previous + 1,
        );
      }
    }

    syncRef.current =
      synchronizeContainer;

    // Place the host before its first
    // React portal render.

    synchronizeContainer();

    setHost(element);

    // React to modal registration,
    // unregistration and metadata changes.

    const unsubscribe =
      manager?.subscribe(
        synchronizeContainer,
      );

    // --------------------------------------------
    // Cleanup
    // --------------------------------------------

    return () => {
      disposed = true;

      unsubscribe?.();

      syncRef.current = null;

      element.remove();
    };
  }, [containerRef]);

  // ----------------------------------------------
  // Explicit container changes
  // ----------------------------------------------

  useIsomorphicLayoutEffect(() => {
    syncRef.current?.();
  }, [portalContainer]);

  return {
    host,
    revision,
  };
}