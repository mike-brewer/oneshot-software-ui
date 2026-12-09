import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useLatestRef } from './useLatestRef';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

const MAX_TIMEOUT_DELAY = 2_147_483_647;

export interface UseTimeoutResult {
  start: (delay?: number) => void;

  clear: () => void;

  isPending: () => boolean;
}

/**
 * Manages a restartable timeout.
 *
 * The latest committed callback is invoked when
 * the timeout completes.
 *
 * Starting a new timeout cancels the existing one.
 *
 * Automatically clears pending work on unmount.
 */
export function useTimeout(
  callback: () => void,
  defaultDelay = 0,
): UseTimeoutResult {
  const callbackRef =
    useLatestRef(callback);

  const defaultDelayRef =
    useLatestRef(defaultDelay);

  const timerRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);

      timerRef.current = null;
    }
  }, []);

  const start = useCallback(
    (delay?: number) => {
      clear();

      const requestedDelay =
        delay ?? defaultDelayRef.current;

      const safeDelay =
        Number.isFinite(requestedDelay)
          ? Math.min(
              MAX_TIMEOUT_DELAY,
              Math.max(0, requestedDelay),
            )
          : 0;

      timerRef.current = setTimeout(() => {
        timerRef.current = null;

        callbackRef.current();
      }, safeDelay);
    },
    [
      clear,
      callbackRef,
      defaultDelayRef,
    ],
  );

  const isPending = useCallback(
    (): boolean => {
      return timerRef.current !== null;
    },
    [],
  );

  // Cancel pending work when the component
  // is removed from the DOM.

  useIsomorphicLayoutEffect(() => {
    return clear;
  }, [clear]);

  return useMemo(
    () => ({
      start,
      clear,
      isPending,
    }),
    [start, clear, isPending],
  );
}