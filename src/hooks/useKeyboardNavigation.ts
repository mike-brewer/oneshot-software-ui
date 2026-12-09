import {
  useCallback,
  useMemo,
  type KeyboardEvent,
} from 'react';

import {
  useControllableState,
} from './useControllableState';

import {
  getFirstEnabledItem,
  getLastEnabledItem,
  getNavigationAction,
  getNextActiveId,
  isEnabledItem,
} from '../utils/keyboardNavigation';

import type {
  NavigationAction,
  NavigationDirection,
  NavigationFocusStrategy,
  NavigationItem,
  NavigationOrientation,
} from '../types/navigation';

export interface UseKeyboardNavigationOptions {
  items: readonly NavigationItem[];

  activeId?: string | null;

  defaultActiveId?: string | null;

  onActiveIdChange?: (
    id: string | null,
  ) => void;

  onActivate?: (
    id: string,
  ) => void;

  onFocusItem?: (
    id: string,
  ) => void;

  orientation?: NavigationOrientation;

  direction?: NavigationDirection;

  initialFocus?: NavigationFocusStrategy;

  loop?: boolean;

  homeEnd?: boolean;

  activateOnEnter?: boolean;

  activateOnSpace?: boolean;

  disabled?: boolean;
}

export interface NavigationSetOptions {
  focus?: boolean;
}

export interface UseKeyboardNavigationResult {
  activeId: string | null;

  setActiveId: (
    id: string | null,
    options?: NavigationSetOptions,
  ) => boolean;

  move: (
    action: NavigationAction,
  ) => boolean;

  activate: (
    id?: string | null,
  ) => boolean;

  reset: () => void;

  handleKeyDown: (
    event: KeyboardEvent<HTMLElement>,
  ) => boolean;

  isActive: (
    id: string,
  ) => boolean;

  getTabIndex: (
    id: string,
  ) => 0 | -1;
}

function getInitialActiveId(
  items: readonly NavigationItem[],

  defaultActiveId:
    | string
    | null
    | undefined,

  strategy: NavigationFocusStrategy,
): string | null {
  // Explicit null represents no active item.

  if (defaultActiveId === null) {
    return null;
  }

  if (
    defaultActiveId !== undefined &&
    isEnabledItem(
      items,
      defaultActiveId,
    )
  ) {
    return defaultActiveId;
  }

  if (strategy === 'first') {
    return (
      getFirstEnabledItem(items)?.id ??
      null
    );
  }

  if (strategy === 'last') {
    return (
      getLastEnabledItem(items)?.id ??
      null
    );
  }

  return null;
}

/**
 * Shared keyboard navigation for collections
 * such as menus, listboxes and tab lists.
 *
 * This hook manages the active item independently
 * of the consuming component's selected value.
 *
 * DOM focus is requested through onFocusItem.
 * The consumer decides how to implement it.
 */
export function useKeyboardNavigation({
  items,

  activeId: controlledActiveId,

  defaultActiveId,

  onActiveIdChange,

  onActivate,

  onFocusItem,

  orientation = 'vertical',

  direction = 'ltr',

  initialFocus = 'first',

  loop = true,

  homeEnd = true,

  activateOnEnter = true,

  activateOnSpace = true,

  disabled = false,
}: UseKeyboardNavigationOptions): UseKeyboardNavigationResult {
  const [
    storedActiveId,
    setStoredActiveId,
  ] = useControllableState<string | null>({
    value: controlledActiveId,

    defaultValue: getInitialActiveId(
      items,
      defaultActiveId,
      initialFocus,
    ),

    onChange: onActiveIdChange,
  });

  // An item may be removed or disabled
  // between renders.
  //
  // Never expose an invalid item as active.

  const activeId =
    storedActiveId !== null &&
    isEnabledItem(
      items,
      storedActiveId,
    )
      ? storedActiveId
      : null;

  // Update the active item.

  const setActiveId = useCallback(
    (
      id: string | null,

      options: NavigationSetOptions = {},
    ): boolean => {
      if (disabled) {
        return false;
      }

      if (
        id !== null &&
        !isEnabledItem(items, id)
      ) {
        return false;
      }

      setStoredActiveId(id);

      if (
        options.focus &&
        id !== null
      ) {
        onFocusItem?.(id);
      }

      return true;
    },
    [
      disabled,
      items,
      setStoredActiveId,
      onFocusItem,
    ],
  );

  // Move relative to the active item.

  const move = useCallback(
    (
      action: NavigationAction,
    ): boolean => {
      if (disabled) {
        return false;
      }

      const nextId = getNextActiveId(
        items,

        activeId,

        action,

        { loop },
      );

      if (nextId === null) {
        return false;
      }

      return setActiveId(
        nextId,
        { focus: true },
      );
    },
    [
      disabled,
      items,
      activeId,
      loop,
      setActiveId,
    ],
  );

  // Activate a particular item.

  const activate = useCallback(
    (
      id: string | null = activeId,
    ): boolean => {
      if (
        disabled ||
        id === null ||
        !onActivate ||
        !isEnabledItem(items, id)
      ) {
        return false;
      }

      onActivate(id);

      return true;
    },
    [
      disabled,
      activeId,
      items,
      onActivate,
    ],
  );

  // Reset to the configured initial state.

  const reset = useCallback(() => {
    if (disabled) {
      return;
    }

    setActiveId(
      getInitialActiveId(
        items,
        defaultActiveId,
        initialFocus,
      ),
    );
  }, [
    disabled,
    items,
    defaultActiveId,
    initialFocus,
    setActiveId,
  ]);

  // Keyboard event handling.

  const handleKeyDown = useCallback(
    (
      event: KeyboardEvent<HTMLElement>,
    ): boolean => {
      if (
        disabled ||
        event.defaultPrevented ||
        event.nativeEvent.isComposing ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey
      ) {
        return false;
      }

      const action =
        getNavigationAction(
          event.key,
          {
            orientation,
            direction,
            homeEnd,
          },
        );

      if (action !== null) {
        const handled = move(action);

        if (handled) {
          event.preventDefault();
        }

        return handled;
      }

      const isActivationKey =
        (
          activateOnEnter &&
          event.key === 'Enter'
        ) ||
        (
          activateOnSpace &&
          event.key === ' '
        );

      if (isActivationKey) {
        if (
          activeId === null ||
          !onActivate
        ) {
          return false;
        }

        // Suppress native activation so
        // the action does not execute twice.

        event.preventDefault();

        if (!event.repeat) {
          activate();
        }

        return true;
      }

      return false;
    },
    [
      disabled,
      orientation,
      direction,
      homeEnd,
      activateOnEnter,
      activateOnSpace,
      activeId,
      onActivate,
      move,
      activate,
    ],
  );

  // Determine whether an item is active.

  const isActive = useCallback(
    (
      id: string,
    ): boolean => {
      return activeId === id;
    },
    [activeId],
  );

  // Supports roving tabindex.
  //
  // If no active item is available,
  // the first enabled item remains
  // accessible through Tab navigation.

  const tabStopId =
    activeId ??
    getFirstEnabledItem(items)?.id ??
    null;

  const getTabIndex = useCallback(
    (
      id: string,
    ): 0 | -1 => {
      if (disabled) {
        return -1;
      }

      return tabStopId === id
        ? 0
        : -1;
    },
    [
      disabled,
      tabStopId,
    ],
  );

  return useMemo(
    () => ({
      activeId,
      setActiveId,
      move,
      activate,
      reset,
      handleKeyDown,
      isActive,
      getTabIndex,
    }),
    [
      activeId,
      setActiveId,
      move,
      activate,
      reset,
      handleKeyDown,
      isActive,
      getTabIndex,
    ],
  );
}