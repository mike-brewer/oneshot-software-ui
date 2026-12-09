import {
  forwardRef,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import './Tabs.scss';

export type TabsSize =
  | 'sm'
  | 'md'
  | 'lg';

export type TabsOrientation =
  | 'horizontal'
  | 'vertical';

export type TabsVariant =
  | 'underline'
  | 'filled'
  | 'pill';

export type TabsActivationMode =
  | 'automatic'
  | 'manual';

export interface TabsItem {
  value: string;
  label: ReactNode;
  content: ReactNode;

  icon?: ReactNode;
  disabled?: boolean;

  title?: string;
  ariaLabel?: string;
}

export interface TabsProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'onChange'
  > {
  items: TabsItem[];

  value?: string;
  defaultValue?: string;

  orientation?: TabsOrientation;
  variant?: TabsVariant;
  size?: TabsSize;

  activationMode?: TabsActivationMode;

  keepMounted?: boolean;
  fullWidth?: boolean;
  equalWidth?: boolean;

  listClassName?: string;
  contentClassName?: string;

  listStyle?: CSSProperties;
  contentStyle?: CSSProperties;

  ariaLabel?: string;

  onValueChange?: (value: string) => void;
}

export const Tabs = forwardRef<
  HTMLDivElement,
  TabsProps
>(
  (
    {
      items,

      value,
      defaultValue,

      orientation = 'horizontal',
      variant = 'underline',
      size = 'md',

      activationMode = 'automatic',

      keepMounted = true,
      fullWidth = true,
      equalWidth = false,

      listClassName,
      contentClassName,

      listStyle,
      contentStyle,

      ariaLabel = 'Tabs',

      className,

      onValueChange,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();

    const tabRefs = useRef(
      new Map<string, HTMLButtonElement>(),
    );

    const enabledItems = items.filter(
      (item) => !item.disabled,
    );

    const firstEnabled =
      enabledItems[0]?.value;

    const [internalValue, setInternalValue] =
      useState<string | undefined>(
        () =>
          enabledItems.some(
            (item) => item.value === defaultValue,
          )
            ? defaultValue
            : firstEnabled,
      );

    const [focusedValue, setFocusedValue] =
      useState<string | undefined>(undefined);

    const isControlled = value !== undefined;

    const requestedValue = isControlled
      ? value
      : internalValue;

    const activeValue = enabledItems.some(
      (item) => item.value === requestedValue,
    )
      ? requestedValue
      : firstEnabled;

    const tabbableValue =
      activationMode === 'manual' &&
      enabledItems.some(
        (item) => item.value === focusedValue,
      )
        ? focusedValue
        : activeValue;

    function selectTab(nextValue: string) {
      const item = items.find(
        (item) => item.value === nextValue,
      );

      if (!item || item.disabled) {
        return;
      }

      if (!isControlled) {
        setInternalValue(nextValue);
      }

      if (nextValue !== activeValue) {
        onValueChange?.(nextValue);
      }
    }

    function focusTab(nextValue: string) {
      tabRefs.current
        .get(nextValue)
        ?.focus();
    }

    function handleKeyDown(
      event: KeyboardEvent<HTMLButtonElement>,
      currentValue: string,
    ) {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey
      ) {
        return;
      }

      const currentIndex =
        enabledItems.findIndex(
          (item) => item.value === currentValue,
        );

      if (
        currentIndex < 0 ||
        enabledItems.length === 0
      ) {
        return;
      }

      const isHorizontal =
        orientation === 'horizontal';

      let nextIndex = currentIndex;

      switch (event.key) {
        case 'ArrowRight':
          if (!isHorizontal) return;

          nextIndex =
            (currentIndex + 1) %
            enabledItems.length;

          break;

        case 'ArrowLeft':
          if (!isHorizontal) return;

          nextIndex =
            (
              currentIndex -
              1 +
              enabledItems.length
            ) % enabledItems.length;

          break;

        case 'ArrowDown':
          if (isHorizontal) return;

          nextIndex =
            (currentIndex + 1) %
            enabledItems.length;

          break;

        case 'ArrowUp':
          if (isHorizontal) return;

          nextIndex =
            (
              currentIndex -
              1 +
              enabledItems.length
            ) % enabledItems.length;

          break;

        case 'Home':
          nextIndex = 0;
          break;

        case 'End':
          nextIndex = enabledItems.length - 1;
          break;

        default:
          return;
      }

      event.preventDefault();

      const nextItem =
        enabledItems[nextIndex];

      if (!nextItem) {
        return;
      }

      focusTab(nextItem.value);
    }

    function getTabId(itemValue: string) {
      return (
        `os-tabs-${generatedId}-tab-` +
        encodeURIComponent(itemValue)
      );
    }

    function getPanelId(itemValue: string) {
      return (
        `os-tabs-${generatedId}-panel-` +
        encodeURIComponent(itemValue)
      );
    }

    const classes = [
      'os-tabs',
      `os-tabs--${orientation}`,
      `os-tabs--${variant}`,
      `os-tabs--${size}`,

      fullWidth && 'os-tabs--full-width',
      equalWidth && 'os-tabs--equal-width',

      className,
    ]
      .filter(Boolean)
      .join(' ');

    const listClasses = [
      'os-tabs__list',
      listClassName,
    ]
      .filter(Boolean)
      .join(' ');

    const contentClasses = [
      'os-tabs__content',
      contentClassName,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        {...props}
        ref={ref}
        className={classes}
      >
        <div
          role="tablist"
          aria-label={ariaLabel}
          aria-orientation={orientation}
          className={listClasses}
          style={listStyle}
          onBlur={(event) => {
            if (
              !event.currentTarget.contains(
                event.relatedTarget,
              )
            ) {
              setFocusedValue(undefined);
            }
          }}
        >
          {items.map((item) => {
            const isActive =
              item.value === activeValue;

            return (
              <button
                key={item.value}
                ref={(element) => {
                  if (element) {
                    tabRefs.current.set(
                      item.value,
                      element,
                    );
                  } else {
                    tabRefs.current.delete(
                      item.value,
                    );
                  }
                }}
                id={getTabId(item.value)}
                type="button"
                role="tab"
                className="os-tabs__tab"
                disabled={item.disabled}
                title={item.title}
                aria-label={item.ariaLabel}
                aria-selected={isActive}
                aria-controls={getPanelId(
                  item.value,
                )}
                tabIndex={
                  !item.disabled &&
                  item.value === tabbableValue
                    ? 0
                    : -1
                }
                onClick={(event) => {
                    selectTab(item.value);
                }}
                onFocus={() => {
                  setFocusedValue(item.value);

                  if (
                    activationMode === 'automatic'
                  ) {
                    selectTab(item.value);
                  }
                }}
                onKeyDown={(event) =>
                  handleKeyDown(
                    event,
                    item.value,
                  )
                }
              >
                {item.icon != null && (
                  <span
                    className="os-tabs__icon"
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                )}

                <span className="os-tabs__label">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className={contentClasses}
          style={contentStyle}
        >
          {items.map((item) => {
            const isActive =
              item.value === activeValue;

            return (
              <div
                key={item.value}
                id={getPanelId(item.value)}
                role="tabpanel"
                aria-labelledby={getTabId(
                  item.value,
                )}
                className="os-tabs__panel"
                hidden={!isActive}
                tabIndex={0}
              >
                {(keepMounted || isActive) &&
                  item.content}
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);

Tabs.displayName = 'Tabs';