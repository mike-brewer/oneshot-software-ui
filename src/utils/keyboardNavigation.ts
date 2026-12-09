import type {
  NavigationAction,
  NavigationItem,
  NavigationKeyOptions,
  NavigationMoveOptions,
} from '../types/navigation';

/**
 * Returns only enabled navigation items.
 */
export function getEnabledItems<
  T extends NavigationItem,
>(
  items: readonly T[],
): T[] {
  return items.filter(
    (item) => !item.disabled,
  );
}

/**
 * Determines whether an item exists and
 * is currently enabled.
 */
export function isEnabledItem(
  items: readonly NavigationItem[],
  id: string | null | undefined,
): boolean {
  if (id == null) {
    return false;
  }

  return items.some(
    (item) =>
      item.id === id &&
      !item.disabled,
  );
}

/**
 * Returns the first enabled item.
 */
export function getFirstEnabledItem<
  T extends NavigationItem,
>(
  items: readonly T[],
): T | undefined {
  return items.find(
    (item) => !item.disabled,
  );
}

/**
 * Returns the last enabled item.
 */
export function getLastEnabledItem<
  T extends NavigationItem,
>(
  items: readonly T[],
): T | undefined {
  for (
    let index = items.length - 1;
    index >= 0;
    index -= 1
  ) {
    const item = items[index];

    if (!item.disabled) {
      return item;
    }
  }

  return undefined;
}

/**
 * Resolves a requested active item against
 * a potentially changing collection.
 *
 * Falls back to the first enabled item
 * when the requested item is unavailable.
 */
export function resolveActiveId(
  items: readonly NavigationItem[],
  activeId: string | null | undefined,
): string | null {
  if (
    activeId != null &&
    isEnabledItem(items, activeId)
  ) {
    return activeId;
  }

  return (
    getFirstEnabledItem(items)?.id ??
    null
  );
}

/**
 * Converts a keyboard key into a logical
 * navigation action.
 *
 * Horizontal navigation accounts for
 * left-to-right and right-to-left layouts.
 */
export function getNavigationAction(
  key: string,

  options: NavigationKeyOptions = {},
): NavigationAction | null {
  const {
    orientation = 'vertical',

    direction = 'ltr',

    homeEnd = true,
  } = options;

  if (homeEnd) {
    if (key === 'Home') {
      return 'first';
    }

    if (key === 'End') {
      return 'last';
    }
  }

  const vertical =
    orientation === 'vertical' ||
    orientation === 'both';

  const horizontal =
    orientation === 'horizontal' ||
    orientation === 'both';

  if (vertical) {
    if (key === 'ArrowDown') {
      return 'next';
    }

    if (key === 'ArrowUp') {
      return 'previous';
    }
  }

  if (horizontal) {
    if (key === 'ArrowRight') {
      return direction === 'rtl'
        ? 'previous'
        : 'next';
    }

    if (key === 'ArrowLeft') {
      return direction === 'rtl'
        ? 'next'
        : 'previous';
    }
  }

  return null;
}

/**
 * Calculates the next active item without
 * modifying the supplied collection.
 *
 * Disabled items are skipped.
 *
 * Returns null when no enabled items exist.
 */
export function getNextActiveId(
  items: readonly NavigationItem[],

  activeId: string | null | undefined,

  action: NavigationAction,

  options: NavigationMoveOptions = {},
): string | null {
  const {
    loop = true,
  } = options;

  const enabledItems =
    getEnabledItems(items);

  if (enabledItems.length === 0) {
    return null;
  }

  if (action === 'first') {
    return enabledItems[0].id;
  }

  if (action === 'last') {
    return enabledItems[
      enabledItems.length - 1
    ].id;
  }

  const currentIndex =
    enabledItems.findIndex(
      (item) => item.id === activeId,
    );

  // If the active item does not exist,
  // begin at the appropriate boundary.

  if (currentIndex === -1) {
    return action === 'previous'
      ? enabledItems[
          enabledItems.length - 1
        ].id
      : enabledItems[0].id;
  }

  const delta =
    action === 'next'
      ? 1
      : -1;

  let nextIndex =
    currentIndex + delta;

  if (loop) {
    nextIndex =
      (
        nextIndex +
        enabledItems.length
      ) % enabledItems.length;
  } else {
    nextIndex = Math.max(
      0,
      Math.min(
        enabledItems.length - 1,
        nextIndex,
      ),
    );
  }

  return enabledItems[nextIndex].id;
}