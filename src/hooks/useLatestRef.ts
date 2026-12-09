import {
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

/**
 * Returns a stable ref containing the latest
 * committed value.
 *
 * Useful for accessing current props and callbacks
 * from timers, subscriptions and event listeners
 * without recreating those effects.
 */
export function useLatestRef<T>(
  value: T,
): RefObject<T> {
  const ref = useRef<T>(value);

  useIsomorphicLayoutEffect(() => {
    ref.current = value;
  }, [value]);

  return ref;
}