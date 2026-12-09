import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';

import { Button } from '../Button';

import type {
  ButtonSize,
  ButtonVariant,
} from '../Button';

import {
  FloatingOverlay,
} from '../../primitives/FloatingOverlay';

import {
  OverlayList,
  OverlayListItem,
  OverlayListLabel,
  OverlayListSeparator,
  type OverlayListItemElement,
} from '../../primitives/OverlayList';

import { classNames } from '../../utils/classNames';

import {
  getFirstEnabledItem,
  getLastEnabledItem,
} from '../../utils/keyboardNavigation';

import {
  useControllableState,
} from '../../hooks/useControllableState';

import {
  useMergedRefs,
} from '../../hooks/useMergedRefs';

import {
  useKeyboardNavigation,
} from '../../hooks/useKeyboardNavigation';

import {
  useTypeahead,
} from '../../hooks/useTypeahead';

import {
  useMenuStack,
} from '../../hooks/useMenuStack';

import type {
  DismissDetails,
} from '../../hooks/useDismiss';

import type {
  FloatingPlacement,
  FloatingPoint,
} from '../../types/overlays';

import type {
  NavigationItem,
} from '../../types/navigation';

import {
  useState,
} from 'react';

import './Menu.scss';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export type MenuMode =
  | 'dropdown'
  | 'context';

export type MenuPlacement =
  FloatingPlacement;

export interface MenuActionItem {
  type?: 'item';

  id: string;

  label: ReactNode;

  icon?: ReactNode;

  shortcut?: string;

  disabled?: boolean;

  danger?: boolean;

  checked?: boolean;

  closeOnSelect?: boolean;

  textValue?: string;

  onSelect?: () => void;
}

export interface MenuLabelItem {
  type: 'label';

  id?: string;

  label: ReactNode;
}

export interface MenuSeparatorItem {
  type: 'separator';

  id?: string;
}

export type MenuItem =
  | MenuActionItem
  | MenuLabelItem
  | MenuSeparatorItem;

export interface MenuProps {
  items: readonly MenuItem[];

  trigger: ReactNode;

  mode?: MenuMode;

  placement?: MenuPlacement;

  open?: boolean;

  defaultOpen?: boolean;

  onOpenChange?: (
    open: boolean,
  ) => void;

  disabled?: boolean;

  size?: ButtonSize;

  variant?: ButtonVariant;

  showChevron?: boolean;

  offset?: number;

  minWidth?: number;

  maxWidth?: number;

  className?: string;

  contentClassName?: string;

  contentStyle?: CSSProperties;

  ariaLabel?: string;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function isActionItem(
  item: MenuItem,
): item is MenuActionItem {
  return (
    item.type === undefined ||
    item.type === 'item'
  );
}

function getItemTextValue(
  item: MenuActionItem,
): string {
  if (item.textValue !== undefined) {
    return item.textValue;
  }

  if (
    typeof item.label === 'string' ||
    typeof item.label === 'number'
  ) {
    return String(item.label);
  }

  return '';
}

function focusElement(
  element: HTMLElement | null | undefined,
) {
  if (element?.isConnected) {
    element.focus({
      preventScroll: true,
    });
  }
}

function scrollItemIntoView(
  element: HTMLElement,
  container: HTMLElement | null,
) {
  // Scroll the menu's internal viewport
  // rather than the entire application.

  const viewport =
    container?.querySelector<HTMLElement>(
      '.os-floating-overlay__viewport',
    );

  if (!viewport) {
    return;
  }

  const itemRect =
    element.getBoundingClientRect();

  const viewportRect =
    viewport.getBoundingClientRect();

  if (itemRect.top < viewportRect.top) {
    viewport.scrollTop -=
      viewportRect.top - itemRect.top;
  } else if (
    itemRect.bottom > viewportRect.bottom
  ) {
    viewport.scrollTop +=
      itemRect.bottom - viewportRect.bottom;
  }
}

// --------------------------------------------------
// Icons
// --------------------------------------------------

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --------------------------------------------------
// Menu
// --------------------------------------------------

export const Menu = forwardRef<
  HTMLSpanElement,
  MenuProps
>(function Menu(
  {
    items,

    trigger,

    mode = 'dropdown',

    placement = 'bottom-start',

    open: controlledOpen,

    defaultOpen = false,

    onOpenChange,

    disabled = false,

    size = 'md',

    variant = 'secondary',

    showChevron = true,

    offset = 6,

    minWidth = 180,

    maxWidth = 320,

    className,

    contentClassName,

    contentStyle,

    ariaLabel = 'Actions',
  },

  forwardedRef,
) {
  // ----------------------------------------------
  // IDs
  // ----------------------------------------------

  const menuId = useId();

  const triggerId = useId();

  // ----------------------------------------------
  // Refs
  // ----------------------------------------------

  const anchorRef =
    useRef<HTMLSpanElement>(null);

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const menuRef =
    useRef<HTMLDivElement>(null);

  const itemRefs = useRef(
    new Map<
      string,
      OverlayListItemElement
    >(),
  );

  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  const mergedAnchorRef = useMergedRefs(
    anchorRef,

    forwardedRef,
  );

  // ----------------------------------------------
  // Controlled/uncontrolled state — Part 2
  // ----------------------------------------------

  const [open, setOpen] =
    useControllableState<boolean>({
      value: controlledOpen,

      defaultValue: defaultOpen,

      onChange: onOpenChange,
    });

  const isOpen =
    open && !disabled;

  // ----------------------------------------------
  // Menu stack management
  // ----------------------------------------------

  const menuStack = useMenuStack();
  const closeCallbackRef = useRef<() => void>(() => {});

  useEffect(() => {
    // Update the callback ref before registering
    closeCallbackRef.current = () => {
      setOpen(false);
    };

    menuStack.registerMenu(menuId, closeCallbackRef.current);
    return () => {
      menuStack.unregisterMenu(menuId);
    };
  }, [menuId, menuStack]);

  // ----------------------------------------------
  // Virtual positioning
  // ----------------------------------------------

  const [point, setPoint] =
    useState<FloatingPoint | null>(
      null,
    );

  const virtualPoint =
    mode === 'context'
      ? point
      : null;

  // ----------------------------------------------
  // Item normalization
  // ----------------------------------------------

  const actionItems =
    items.filter(isActionItem);

  const navigationItems: NavigationItem[] =
    actionItems.map((item) => ({
      id: item.id,

      disabled: item.disabled,

      textValue: getItemTextValue(item),
    }));

  const reserveIconSpace =
    actionItems.some(
      (item) => item.icon != null,
    );

  const reserveCheckSpace =
    actionItems.some(
      (item) => item.checked !== undefined,
    );

  // ----------------------------------------------
  // Focus lifecycle
  // ----------------------------------------------

  const readyRef =
    useRef(false);

  const wasOpenRef =
    useRef(false);

  const restoreFocusRef =
    useRef(false);

  function rememberPreviousFocus() {
    const doc =
      anchorRef.current?.ownerDocument;

    const activeElement =
      doc?.activeElement;

    const HTMLElementConstructor =
      doc?.defaultView?.HTMLElement;

    previousFocusRef.current =
      HTMLElementConstructor &&
      activeElement instanceof HTMLElementConstructor
        ? activeElement
        : null;
  }

  function restoreFocus(
    force = false,
  ) {
    const anchor = anchorRef.current;

    if (!anchor?.isConnected) {
        return;
    }

    const doc = anchor.ownerDocument;

    const activeElement =
        doc.activeElement;

    const focusIsUnassigned =
        activeElement === null ||
        activeElement === doc.body ||
        activeElement === doc.documentElement ||
        !activeElement.isConnected;

    const focusIsInsideMenu =
        activeElement !== null &&
        menuRef.current?.contains(
        activeElement,
        ) === true;

    const focusIsOnAnchor =
        activeElement !== null &&
        anchor.contains(activeElement);

    // Do not steal focus from a different
    // component that has already received it.

    if (
        !force &&
        !focusIsUnassigned &&
        !focusIsInsideMenu &&
        !focusIsOnAnchor
    ) {
        return;
    }

    if (mode === 'dropdown') {
        focusElement(
        triggerRef.current,
        );

        return;
    }

    const previous =
        previousFocusRef.current;

    if (
        previous?.isConnected &&
        previous !== doc.body &&
        !menuRef.current?.contains(previous)
    ) {
        focusElement(previous);

        return;
    }

    focusElement(anchor);
  }

  function focusItem(id: string) {
    const element =
      itemRefs.current.get(id);

    if (!element || !readyRef.current) {
      return;
    }

    focusElement(element);

    scrollItemIntoView(
      element,

      menuRef.current,
    );
  }

  // ----------------------------------------------
  // Menu lifecycle
  // ----------------------------------------------

  function requestClose(
    shouldRestoreFocus = false,
  ) {
    restoreFocusRef.current =
      shouldRestoreFocus;

    typeahead.clear();

    setOpen(false);
  }

  function openMenu(
    initialFocus: 'first' | 'last' = 'first',

    nextPoint: FloatingPoint | null = null,
  ) {
    if (disabled) {
      return;
    }

    // Notify the menu stack to close other menus
    menuStack.openMenu(menuId);

    if (!isOpen) {
      rememberPreviousFocus();
    }

    restoreFocusRef.current = false;

    setPoint(nextPoint);

    typeahead.clear();

    const initialItem =
      initialFocus === 'last'
        ? getLastEnabledItem(
            navigationItems,
          )
        : getFirstEnabledItem(
            navigationItems,
          );

    navigation.setActiveId(
      initialItem?.id ?? null,

      {
        focus: isOpen,
      },
    );

    setOpen(true);
  }

  // ----------------------------------------------
  // Item activation
  // ----------------------------------------------

  function activateItem(id: string) {
    const item =
      actionItems.find(
        (candidate) =>
          candidate.id === id,
      );

    if (
      !item ||
      item.disabled ||
      disabled ||
      !isOpen
    ) {
      return;
    }

    const shouldClose =
      item.closeOnSelect !== false;

    if (shouldClose) {
      requestClose(true);
    }

    item.onSelect?.();
  }

  // ----------------------------------------------
  // Keyboard navigation — Part 3
  // ----------------------------------------------

  const navigation =
    useKeyboardNavigation({
      items: navigationItems,

      defaultActiveId: null,

      initialFocus: 'none',

      orientation: 'vertical',

      loop: true,

      homeEnd: true,

      activateOnEnter: true,

      activateOnSpace: true,

      disabled,

      onFocusItem: focusItem,

      onActivate: activateItem,
    });

  // ----------------------------------------------
  // Typeahead — Part 3
  // ----------------------------------------------

  const typeahead =
    useTypeahead({
      items: navigationItems,

      activeId:
        navigation.activeId,

      enabled: isOpen,

      timeout: 500,

      onMatch: (id) => {
        navigation.setActiveId(
          id,

          { focus: true },
        );
      },
    });

  // ----------------------------------------------
  // Opening/closing synchronization
  // ----------------------------------------------

  useIsomorphicLayoutEffect(() => {
    const wasOpen =
      wasOpenRef.current;

    wasOpenRef.current =
      isOpen;

    if (
      isOpen &&
      !wasOpen &&
      !previousFocusRef.current
    ) {
      rememberPreviousFocus();
    }

    if (!isOpen) {
      readyRef.current = false;

      typeahead.clear();

      if (
        wasOpen &&
        restoreFocusRef.current
      ) {
        restoreFocusRef.current = false;

        restoreFocus();
      }

      previousFocusRef.current = null;
    }
  }, [isOpen]);

  // Request closure when an open menu
  // becomes disabled.

  useEffect(() => {
    if (disabled && open) {
      requestClose(false);
    }
  }, [
    disabled,
    open,
  ]);

  // Recover navigation when a currently
  // active item is removed or disabled.

  useIsomorphicLayoutEffect(() => {
    if (
      !isOpen ||
      !readyRef.current
    ) {
      return;
    }

    const activeId =
      navigation.activeId;

    const activeItem =
      actionItems.find(
        (item) =>
          item.id === activeId &&
          !item.disabled,
      );

    if (activeItem) {
      return;
    }

    const first =
      getFirstEnabledItem(
        navigationItems,
      );

    if (first) {
      navigation.setActiveId(
        first.id,

        { focus: true },
      );
    } else {
      navigation.setActiveId(null);

      focusElement(menuRef.current);
    }
  });

  // ----------------------------------------------
  // FloatingOverlay readiness
  // ----------------------------------------------

  function handleReadyChange(
    ready: boolean,
  ) {
    readyRef.current = ready;

    if (!ready) {
      return;
    }

    const activeId =
      navigation.activeId;

    const first =
      getFirstEnabledItem(
        navigationItems,
      );

    const targetId =
      activeId ?? first?.id ?? null;

    if (targetId !== null) {
      navigation.setActiveId(
        targetId,

        { focus: true },
      );
    } else {
      focusElement(menuRef.current);
    }
  }

  // ----------------------------------------------
  // Dropdown trigger interactions
  // ----------------------------------------------

  function handleTriggerClick() {
    if (disabled) {
      return;
    }

    if (isOpen) {
      requestClose(true);
    } else {
      openMenu('first');
    }
  }

  function handleTriggerKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    if (
      disabled ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();

      openMenu('first');

      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();

      openMenu('last');
    }

    // Native Button behavior handles
    // Enter and Space through onClick.
  }

  // ----------------------------------------------
  // Context-menu interactions
  // ----------------------------------------------

  function handleContextMenu(
    event: MouseEvent<HTMLSpanElement>,
  ) {
    if (
      disabled ||
      event.defaultPrevented
    ) {
      return;
    }

    event.preventDefault();

    event.stopPropagation();

    openMenu('first', {
      x: event.clientX,
      y: event.clientY,
    });
  }

  function handleContextKeyDown(
    event: KeyboardEvent<HTMLSpanElement>,
  ) {
    if (
      disabled ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    const contextMenuKey =
      event.key === 'ContextMenu';

    const shiftF10 =
      event.shiftKey &&
      event.key === 'F10';

    if (
      !contextMenuKey &&
      !shiftF10
    ) {
      return;
    }

    event.preventDefault();

    event.stopPropagation();

    // Keyboard-triggered context menus
    // are positioned relative to the focused
    // element when possible.

    const focused =
      event.currentTarget.ownerDocument
        .activeElement;

    const anchor =
      focused &&
      event.currentTarget.contains(focused)
        ? focused
        : event.currentTarget;

    const rect =
      anchor.getBoundingClientRect();

    openMenu('first', {
      x: rect.left,
      y: rect.bottom,
    });
  }

  // ----------------------------------------------
  // Menu keyboard interactions
  // ----------------------------------------------

  function handleMenuKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if (
      event.defaultPrevented ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    // Escape is handled by FloatingOverlay
    // and our document-scoped manager.

    if (event.key === 'Escape') {
      return;
    }

    if (event.key === 'Tab') {
        requestClose(false);

        restoreFocus(true);

        return;
    }

    // Typeahead gets the first opportunity
    // to handle printable characters.

    if (
      typeahead.handleKeyDown(event)
    ) {
      event.stopPropagation();

      return;
    }

    if (
      navigation.handleKeyDown(event)
    ) {
      typeahead.clear();

      event.stopPropagation();
    }
  }

  // ----------------------------------------------
  // Managed dismissal — Part 7C
  // ----------------------------------------------

  function handleDismiss({
    reason,
  }: DismissDetails) {
    requestClose(
      reason === 'escape',
    );
  }

  // ----------------------------------------------
  // Menu item rendering
  // ----------------------------------------------

  function renderItem(
    item: MenuItem,

    index: number,
  ) {
    if (item.type === 'label') {
      return (
        <OverlayListLabel
          key={
            item.id ??
            `label-${index}`
          }
          aria-hidden="true"
        >
          {item.label}
        </OverlayListLabel>
      );
    }

    if (item.type === 'separator') {
      return (
        <OverlayListSeparator
          key={
            item.id ??
            `separator-${index}`
          }
          decorative={false}
        />
      );
    }

    const checkable =
      item.checked !== undefined;

    const itemDisabled =
      disabled ||
      item.disabled === true;

    return (
      <OverlayListItem
        key={item.id}

        ref={(element) => {
          if (element) {
            itemRefs.current.set(
              item.id,
              element,
            );
          } else {
            itemRefs.current.delete(
              item.id,
            );
          }
        }}

        as="button"

        role={
          checkable
            ? 'menuitemcheckbox'
            : 'menuitem'
        }

        aria-checked={
          checkable
            ? item.checked
            : undefined
        }

        label={item.label}

        icon={item.icon}

        shortcut={item.shortcut}

        active={
          navigation.isActive(
            item.id,
          )
        }

        selected={
          item.checked === true
        }

        disabled={itemDisabled}

        danger={item.danger}

        reserveIconSpace={
          reserveIconSpace
        }

        reserveCheckSpace={
          reserveCheckSpace
        }

        showCheck={
          checkable ||
          reserveCheckSpace
        }

        tabIndex={-1}

        onFocus={() => {
          if (!itemDisabled) {
            navigation.setActiveId(
              item.id,
            );
          }
        }}

        onPointerMove={(event) => {
          if (
            itemDisabled ||
            event.pointerType === 'touch'
          ) {
            return;
          }

          if (
            navigation.activeId !==
            item.id
          ) {
            typeahead.clear();

            navigation.setActiveId(
              item.id,

              { focus: true },
            );
          }
        }}

        onActivate={() => {
          navigation.activate(
            item.id,
          );
        }}
      />
    );
  }

  // ----------------------------------------------
  // Class names
  // ----------------------------------------------

  const anchorClasses = classNames(
    'os-menu-trigger',

    `os-menu-trigger--${mode}`,

    disabled &&
      'os-menu-trigger--disabled',

    isOpen &&
      'os-menu-trigger--open',

    className,
  );

  const menuClasses = classNames(
    'os-menu',

    `os-menu--${size}`,

    contentClassName,
  );

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <>
      <span
        ref={mergedAnchorRef}

        className={anchorClasses}

        tabIndex={
          mode === 'context' &&
          !disabled
            ? 0
            : undefined
        }

        aria-label={
          mode === 'context'
            ? ariaLabel
            : undefined
        }

        aria-haspopup={
          mode === 'context'
            ? 'menu'
            : undefined
        }

        aria-expanded={
          mode === 'context'
            ? isOpen
            : undefined
        }

        aria-controls={
          mode === 'context' &&
          isOpen
            ? menuId
            : undefined
        }

        aria-disabled={
          mode === 'context' &&
          disabled
            ? true
            : undefined
        }

        onContextMenu={
          mode === 'context'
            ? handleContextMenu
            : undefined
        }

        onKeyDown={
          mode === 'context'
            ? handleContextKeyDown
            : undefined
        }
      >
        {mode === 'dropdown' ? (
          <Button
            ref={triggerRef}

            id={triggerId}

            size={size}

            variant={variant}

            disabled={disabled}

            aria-label={ariaLabel}

            aria-haspopup="menu"

            aria-expanded={isOpen}

            aria-controls={
              isOpen
                ? menuId
                : undefined
            }

            rightIcon={
              showChevron ? (
                <span
                  className="
                    os-menu-trigger__chevron
                  "
                >
                  <ChevronDownIcon />
                </span>
              ) : undefined
            }

            onClick={
              handleTriggerClick
            }

            onKeyDown={
              handleTriggerKeyDown
            }
          >
            {trigger}
          </Button>
        ) : (
          trigger
        )}
      </span>

      <FloatingOverlay
        ref={menuRef}

        id={menuId}

        role="menu"

        aria-label={ariaLabel}

        tabIndex={-1}

        open={isOpen}

        anchorRef={anchorRef}

        point={virtualPoint}

        variant="menu"

        placement={placement}

        offset={offset}

        minWidth={minWidth}

        maxWidth={maxWidth}

        flip

        shift

        shiftMainAxis={false}

        constrainSize

        scrollable

        escapeKey

        outsidePointer

        outsideFocus={false}

        preventEscapeDefault

        hideWhenAnchorOutsideViewport

        dismissWhenAnchorHidden

        onAnchorHidden={() => {
          requestClose(false);
        }}

        onDismiss={handleDismiss}

        onReadyChange={
          handleReadyChange
        }

        onKeyDown={
          handleMenuKeyDown
        }

        className={menuClasses}

        style={contentStyle}
      >
        <OverlayList size={size}>
          {items.map(renderItem)}
        </OverlayList>
      </FloatingOverlay>
    </>
  );
});

Menu.displayName = 'Menu';