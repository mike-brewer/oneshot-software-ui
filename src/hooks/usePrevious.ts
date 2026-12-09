import {
  useEffect,
  useRef,
} from 'react';

/**
 * Returns the value from the previous
 * committed render.
 *
 * Returns undefined before a previous
 * value has been recorded.
 */
export function usePrevious<T>(
  value: T,
): T | undefined {
  const ref = useRef<T | undefined>(
    undefined,
  );

  const previous = ref.current;

  useEffect(() => {
    ref.current = value;
  });

  return previous;
}