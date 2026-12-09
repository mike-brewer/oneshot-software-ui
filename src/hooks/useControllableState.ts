import {
  useCallback,
  useState,
} from 'react';

import { useLatestRef } from './useLatestRef';

export interface UseControllableStateOptions<T> {
  value?: T;

  defaultValue: T;

  onChange?: (value: T) => void;

  isEqual?: (
    previous: T,
    next: T,
  ) => boolean;
}

export type ControllableStateSetter<T> = (
  value: T,
) => void;

export type UseControllableStateResult<T> = [
  value: T,
  setValue: ControllableStateSetter<T>,
  isControlled: boolean,
];

/**
 * Manages either controlled or uncontrolled
 * component state.
 *
 * A defined value prop indicates controlled mode.
 *
 * In controlled mode, setValue requests a change
 * through onChange without changing internal state.
 *
 * In uncontrolled mode, setValue updates internal
 * state and notifies the consumer.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
  isEqual = Object.is,
}: UseControllableStateOptions<T>): UseControllableStateResult<T> {
  const [internalValue, setInternalValue] =
    useState<T>(() => defaultValue);

  const isControlled =
    value !== undefined;

  const currentValue = isControlled
    ? (value as T)
    : internalValue;

  const valueRef =
    useLatestRef(currentValue);

  const controlledRef =
    useLatestRef(isControlled);

  const onChangeRef =
    useLatestRef(onChange);

  const isEqualRef =
    useLatestRef(isEqual);

  const setValue = useCallback(
    (nextValue: T): void => {
      const previousValue =
        valueRef.current;

      if (
        isEqualRef.current(
          previousValue,
          nextValue,
        )
      ) {
        return;
      }

      if (!controlledRef.current) {
        // Keep the pending value current so
        // successive calls before the next render
        // can compare against the latest request.
        valueRef.current = nextValue;

        setInternalValue(() => nextValue);
      }

      onChangeRef.current?.(nextValue);
    },
    [
      valueRef,
      controlledRef,
      onChangeRef,
      isEqualRef,
    ],
  );

  return [
    currentValue,
    setValue,
    isControlled,
  ];
}