import {
  useCallback,
  type Ref,
  type RefCallback,
} from 'react';

type PossibleRef<T> =
  | Ref<T>
  | null
  | undefined;

/**
 * Assigns a value to either an object ref
 * or a callback ref.
 *
 * Supports React 19 callback-ref cleanup.
 */
function setRef<T>(
  ref: PossibleRef<T>,
  value: T | null,
): void | (() => void) {
  if (typeof ref === 'function') {
    return ref(value);
  }

  if (ref != null) {
    ref.current = value;
  }
}

/**
 * Combines multiple refs into a single
 * callback ref.
 */
export function mergeRefs<T>(
  ...refs: PossibleRef<T>[]
): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) =>
      setRef(ref, node),
    );

    const hasCleanup = cleanups.some(
      (cleanup) =>
        typeof cleanup === 'function',
    );

    // React 18 and traditional callback refs
    // receive null when the element detaches.
    if (!hasCleanup) {
      return;
    }

    // React 19 supports cleanup functions
    // returned by callback refs.
    return () => {
      refs.forEach((ref, index) => {
        const cleanup = cleanups[index];

        if (typeof cleanup === 'function') {
          cleanup();
        } else {
          setRef(ref, null);
        }
      });
    };
  };
}

/**
 * React hook version of mergeRefs.
 *
 * Keep the number and ordering of supplied
 * refs consistent between renders.
 */
export function useMergedRefs<T>(
  ...refs: PossibleRef<T>[]
): RefCallback<T> {
  return useCallback(
    mergeRefs(...refs),
    refs,
  );
}