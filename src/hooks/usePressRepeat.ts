import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type MouseEvent,
  type PointerEvent,
  type ButtonHTMLAttributes,
} from 'react';

import { useLatestRef } from './useLatestRef';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

export type PressRepeatSource =
  | 'pointer'
  | 'keyboard';

export interface PressRepeatModifiers {
  shiftKey: boolean;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
}

export interface PressRepeatEvent
  extends PressRepeatModifiers {
  source: PressRepeatSource;

  repeat: boolean;
}

export interface UsePressRepeatOptions {
  onPress: (
    event: PressRepeatEvent,
  ) => void;

  disabled?: boolean;

  repeatOnHold?: boolean;

  repeatDelay?: number;

  repeatInterval?: number;

  preventFocus?: boolean;
}

export type PressRepeatHandlers = Pick<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'onPointerDown'
  | 'onPointerUp'
  | 'onPointerCancel'
  | 'onLostPointerCapture'
  | 'onClick'
>;

export interface UsePressRepeatResult {
  handlers: PressRepeatHandlers;

  cancel: () => void;

  isPressed: () => boolean;
}

interface ActivePress {
  pointerId: number;

  target: HTMLButtonElement;

  modifiers: PressRepeatModifiers;
}

const MAX_TIMER_DELAY = 2_147_483_647;

function normalizeDelay(
  value: number,
  fallback: number,
  minimum = 0,
): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(
    MAX_TIMER_DELAY,
    Math.max(
      minimum,
      Math.floor(value),
    ),
  );
}

function getModifiers(
  event:
    | PointerEvent<HTMLButtonElement>
    | MouseEvent<HTMLButtonElement>,
): PressRepeatModifiers {
  return {
    shiftKey: event.shiftKey,
    altKey: event.altKey,
    ctrlKey: event.ctrlKey,
    metaKey: event.metaKey,
  };
}

/**
 * Provides desktop-style press-and-hold
 * interactions for native button elements.
 *
 * Pointer activation executes immediately.
 * Repetition begins after repeatDelay and
 * continues at repeatInterval.
 *
 * Keyboard activation executes once through
 * the button's native click behavior.
 */
export function usePressRepeat({
  onPress,

  disabled = false,

  repeatOnHold = true,

  repeatDelay = 400,

  repeatInterval = 75,

  preventFocus = false,
}: UsePressRepeatOptions): UsePressRepeatResult {
  // Current configuration

  const onPressRef =
    useLatestRef(onPress);

  const disabledRef =
    useLatestRef(disabled);

  const repeatOnHoldRef =
    useLatestRef(repeatOnHold);

  const repeatDelayRef =
    useLatestRef(
      normalizeDelay(
        repeatDelay,
        400,
      ),
    );

  const repeatIntervalRef =
    useLatestRef(
      normalizeDelay(
        repeatInterval,
        75,
        16,
      ),
    );

  const preventFocusRef =
    useLatestRef(preventFocus);

  // Active interaction

  const activePressRef =
    useRef<ActivePress | null>(null);

  const delayTimerRef = useRef<
    ReturnType<typeof setTimeout> | null
  >(null);

  const intervalTimerRef = useRef<
    ReturnType<typeof setInterval> | null
  >(null);

  // Timer cleanup

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current !== null) {
      clearTimeout(
        delayTimerRef.current,
      );

      delayTimerRef.current = null;
    }

    if (intervalTimerRef.current !== null) {
      clearInterval(
        intervalTimerRef.current,
      );

      intervalTimerRef.current = null;
    }
  }, []);

  // Cancel the active interaction.

  const cancel = useCallback(() => {
    const active =
      activePressRef.current;

    // Clear this first because releasing pointer
    // capture can trigger additional events.

    activePressRef.current = null;

    clearTimers();

    if (active !== null) {
      try {
        if (
          active.target.hasPointerCapture(
            active.pointerId,
          )
        ) {
          active.target.releasePointerCapture(
            active.pointerId,
          );
        }
      } catch {
        // The pointer or element may already
        // have been removed.
      }
    }
  }, [clearTimers]);

  // Execute one repeated press.

  const executeRepeat = useCallback(() => {
    const active =
      activePressRef.current;

    if (
      active === null ||
      disabledRef.current ||
      !repeatOnHoldRef.current ||
      !active.target.isConnected
    ) {
      cancel();

      return;
    }

    onPressRef.current({
      ...active.modifiers,

      source: 'pointer',

      repeat: true,
    });
  }, [
    cancel,
    disabledRef,
    repeatOnHoldRef,
    onPressRef,
  ]);

  // Start a pointer interaction.

  const handlePointerDown = useCallback(
    (
      event: PointerEvent<HTMLButtonElement>,
    ) => {
      if (
        disabledRef.current ||
        event.defaultPrevented ||
        event.button !== 0 ||
        !event.isPrimary ||
        activePressRef.current !== null
      ) {
        return;
      }

      if (preventFocusRef.current) {
        event.preventDefault();
      }

      const active: ActivePress = {
        pointerId: event.pointerId,

        target: event.currentTarget,

        modifiers: getModifiers(event),
      };

      activePressRef.current = active;

      // Capture the pointer so that the button
      // continues receiving pointer events when
      // the pointer leaves its boundaries.

      try {
        active.target.setPointerCapture(
          active.pointerId,
        );
      } catch {
        // Window-level pointer listeners provide
        // a fallback when capture is unavailable.
      }

      // Execute the initial press immediately.

      onPressRef.current({
        ...active.modifiers,

        source: 'pointer',

        repeat: false,
      });

      // The callback may have cancelled the
      // interaction or removed the button.

      if (
        activePressRef.current !== active ||
        disabledRef.current ||
        !repeatOnHoldRef.current ||
        !active.target.isConnected
      ) {
        return;
      }

      // Wait before starting continuous repeat.

      delayTimerRef.current = setTimeout(
        () => {
          delayTimerRef.current = null;

          if (
            activePressRef.current !== active
          ) {
            return;
          }

          executeRepeat();

          // Recheck the interaction after the
          // consumer callback has executed.

          if (
            activePressRef.current !== active ||
            disabledRef.current ||
            !repeatOnHoldRef.current
          ) {
            return;
          }

          intervalTimerRef.current =
            setInterval(
              executeRepeat,
              repeatIntervalRef.current,
            );
        },

        repeatDelayRef.current,
      );
    },
    [
      disabledRef,
      preventFocusRef,
      onPressRef,
      repeatOnHoldRef,
      repeatDelayRef,
      repeatIntervalRef,
      executeRepeat,
    ],
  );

  // Stop on pointer release.

  const handlePointerUp = useCallback(
    (
      event: PointerEvent<HTMLButtonElement>,
    ) => {
      if (
        activePressRef.current?.pointerId ===
        event.pointerId
      ) {
        cancel();
      }
    },
    [cancel],
  );

  // Stop on pointer cancellation.

  const handlePointerCancel = useCallback(
    (
      event: PointerEvent<HTMLButtonElement>,
    ) => {
      if (
        activePressRef.current?.pointerId ===
        event.pointerId
      ) {
        cancel();
      }
    },
    [cancel],
  );

  // Stop when pointer capture is lost.

  const handleLostPointerCapture = useCallback(
    (
      event: PointerEvent<HTMLButtonElement>,
    ) => {
      if (
        activePressRef.current?.pointerId ===
        event.pointerId
      ) {
        cancel();
      }
    },
    [cancel],
  );

  // Handle keyboard and assistive technology
  // activation through native button clicks.

  const handleClick = useCallback(
    (
      event: MouseEvent<HTMLButtonElement>,
    ) => {
      if (
        disabledRef.current ||
        event.defaultPrevented
      ) {
        return;
      }

      // Pointer activation has already executed
      // during pointerdown. Ignore its click
      // event to prevent duplicate increments.

      if (event.detail !== 0) {
        return;
      }

      onPressRef.current({
        ...getModifiers(event),

        source: 'keyboard',

        repeat: false,
      });
    },
    [
      disabledRef,
      onPressRef,
    ],
  );

  // Cancel if the component becomes disabled
  // or continuous repetition is turned off.

  useIsomorphicLayoutEffect(() => {
    if (disabled) {
      cancel();

      return;
    }

    if (!repeatOnHold) {
      clearTimers();
    }
  }, [
    disabled,
    repeatOnHold,
    cancel,
    clearTimers,
  ]);

  // Global interaction safety.

  useEffect(() => {
    function handleWindowPointerEnd(
      event: globalThis.PointerEvent,
    ) {
      if (
        activePressRef.current?.pointerId ===
        event.pointerId
      ) {
        cancel();
      }
    }

    function handleWindowBlur() {
      cancel();
    }

    function handleVisibilityChange() {
      if (document.hidden) {
        cancel();
      }
    }

    window.addEventListener(
      'pointerup',
      handleWindowPointerEnd,
      true,
    );

    window.addEventListener(
      'pointercancel',
      handleWindowPointerEnd,
      true,
    );

    window.addEventListener(
      'blur',
      handleWindowBlur,
    );

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    return () => {
      window.removeEventListener(
        'pointerup',
        handleWindowPointerEnd,
        true,
      );

      window.removeEventListener(
        'pointercancel',
        handleWindowPointerEnd,
        true,
      );

      window.removeEventListener(
        'blur',
        handleWindowBlur,
      );

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
    };
  }, [cancel]);

  // Stop all pending interactions when
  // the component unmounts.

  useIsomorphicLayoutEffect(() => {
    return cancel;
  }, [cancel]);

  // Imperative interaction state.

  const isPressed = useCallback(
    (): boolean => {
      return activePressRef.current !== null;
    },
    [],
  );

  // Stable event handler object.

  const handlers =
    useMemo<PressRepeatHandlers>(
      () => ({
        onPointerDown: handlePointerDown,

        onPointerUp: handlePointerUp,

        onPointerCancel:
          handlePointerCancel,

        onLostPointerCapture:
          handleLostPointerCapture,

        onClick: handleClick,
      }),
      [
        handlePointerDown,
        handlePointerUp,
        handlePointerCancel,
        handleLostPointerCapture,
        handleClick,
      ],
    );

  return useMemo(
    () => ({
      handlers,
      cancel,
      isPressed,
    }),
    [
      handlers,
      cancel,
      isPressed,
    ],
  );
}