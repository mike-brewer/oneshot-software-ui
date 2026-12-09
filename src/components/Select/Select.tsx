import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
  type SelectHTMLAttributes,
  type KeyboardEvent,
} from 'react';

import { classNames } from '../../utils/classNames';
import { composeEventHandlers } from '../../utils/composeEventHandlers';
import {
  getFirstEnabledItem,
  getLastEnabledItem,
} from '../../utils/keyboardNavigation';

import { useControllableState } from '../../hooks/useControllableState';
import { useMergedRefs } from '../../hooks/useMergedRefs';
import { useKeyboardNavigation } from '../../hooks/useKeyboardNavigation';
import { useTypeahead } from '../../hooks/useTypeahead';

import { FloatingOverlay } from '../../primitives/FloatingOverlay';

import {
  OverlayList,
  OverlayListItem,
  OverlayListLabel,
} from '../../primitives/OverlayList';

import type { ComponentSize } from '../../types/components';
import type { FloatingPlacement } from '../../types/overlays';
import type { NavigationItem } from '../../types/navigation';

import './Select.scss';

export type SelectSize = ComponentSize;
export type SelectPlacement = FloatingPlacement;

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  description?: string;
  textValue?: string;
}

export interface SelectOptionGroup {
  label: string;
  options: readonly SelectOption[];
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    | 'size'
    | 'value'
    | 'defaultValue'
    | 'multiple'
    | 'children'
    | 'onKeyDown'
    | 'onFocus'
    | 'onBlur'
  > {
  size?: SelectSize;

  options?: readonly SelectOption[];
  groups?: readonly SelectOptionGroup[];

  value?: string;
  defaultValue?: string;

  tabIndex?: number;
  title?: string;

  open?: boolean;
  defaultOpen?: boolean;

  placeholder?: string;
  invalid?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;

  placement?: SelectPlacement;
  offset?: number;
  maxHeight?: number;
  maxWidth?: number;
  matchAnchorWidth?: boolean;

  showSelectedIcon?: boolean;
  showCheck?: boolean;

  contentClassName?: string;
  contentStyle?: CSSProperties;

  onValueChange?: (value: string) => void;
  onOpenChange?: (open: boolean) => void;

  onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
  onFocus?: React.FocusEventHandler<HTMLButtonElement>;
  onBlur?: React.FocusEventHandler<HTMLButtonElement>;
}

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

function ChevronIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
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

export const Select = forwardRef<
  HTMLSelectElement,
  SelectProps
>(function Select(
  {
    options = [],
    groups = [],

    size = 'md',

    value,
    defaultValue,

    open: controlledOpen,
    defaultOpen = false,

    placeholder,
    invalid = false,
    fullWidth = false,
    disabled = false,
    required = false,

    leftIcon,

    placement = 'bottom-start',
    offset = 4,
    maxHeight = 320,
    maxWidth,
    matchAnchorWidth = true,

    showSelectedIcon = true,
    showCheck = true,

    className,
    style,
    contentClassName,
    contentStyle,

    id,
    name,
    form,
    autoFocus,

    onChange,
    onValueChange,
    onOpenChange,
    onKeyDown,
    onFocus,
    onBlur,

    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,

    tabIndex,
    title,

    ...nativeProps
  },
  forwardedRef,
) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${generatedId}-listbox`;

  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const nativeRef = useRef<HTMLSelectElement>(null);
  const listboxRef = useRef<HTMLDivElement>(null);

  const itemRefs = useRef(
    new Map<string, HTMLDivElement>(),
  );

  const mergedNativeRef = useMergedRefs(
    nativeRef,
    forwardedRef,
  );

  const allOptions: SelectOption[] = [
    ...options,

    ...groups.flatMap((group) =>
      group.options.map((option) => ({
        ...option,
        disabled: group.disabled || option.disabled,
      })),
    ),
  ];

  const navigationItems: NavigationItem[] =
    allOptions.map((option) => ({
      id: option.value,
      disabled: option.disabled,
      textValue: option.textValue ?? option.label,
    }));

  const initialValue =
    defaultValue ??
    (
      placeholder !== undefined
        ? ''
        : allOptions.find(
            (option) => !option.disabled,
          )?.value ?? ''
    );

  const [selectedValue, setSelectedValue] =
    useControllableState<string>({
      value,
      defaultValue: initialValue,
      onChange: onValueChange,
    });

  const [open, setOpen] =
    useControllableState<boolean>({
      value: controlledOpen,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
    });

  const isOpen = open && !disabled;

  const selectedOption = allOptions.find(
    (option) => option.value === selectedValue,
  );

  const hasSelection = selectedOption !== undefined;

  const isInvalid =
    invalid ||
    ariaInvalid === true ||
    ariaInvalid === 'true' ||
    ariaInvalid === 'grammar' ||
    ariaInvalid === 'spelling';

  const reserveIconSpace = allOptions.some(
    (option) => option.icon != null,
  );

  function getOptionId(optionValue: string) {
    return `${listboxId}-${encodeURIComponent(optionValue)}`;
  }

  function focusTrigger() {
    triggerRef.current?.focus({
      preventScroll: true,
    });
  }

  function scrollItemIntoView(optionValue: string) {
    const item = itemRefs.current.get(optionValue);

    const viewport =
      listboxRef.current?.querySelector<HTMLElement>(
        '.os-floating-overlay__viewport',
      );

    if (!item || !viewport) {
      return;
    }

    const itemRect = item.getBoundingClientRect();
    const viewportRect = viewport.getBoundingClientRect();

    if (itemRect.top < viewportRect.top) {
      viewport.scrollTop -=
        viewportRect.top - itemRect.top;
    } else if (itemRect.bottom > viewportRect.bottom) {
      viewport.scrollTop +=
        itemRect.bottom - viewportRect.bottom;
    }
  }

  function commitValue(nextValue: string) {
    const option = allOptions.find(
        (candidate) => candidate.value === nextValue,
    );

    if (
        disabled ||
        !option ||
        option.disabled ||
        nextValue === selectedValue
    ) {
        return;
    }

    const native = nativeRef.current;

    if (!native) {
        setSelectedValue(nextValue);
        return;
    }

    native.value = nextValue;

    const EventConstructor =
        native.ownerDocument.defaultView?.Event ?? Event;

    native.dispatchEvent(
        new EventConstructor('change', {
        bubbles: true,
        }),
    );

    // The application owns the value in controlled mode.
    if (value !== undefined) {
        native.value = hasSelection ? selectedValue : '';
    }
  }

  function closeSelect(restoreFocus = false) {
    typeahead.clear();
    setOpen(false);

    if (restoreFocus) {
      focusTrigger();
    }
  }

  function activateOption(optionValue: string) {
    const option = allOptions.find(
      (candidate) => candidate.value === optionValue,
    );

    if (!option || option.disabled || disabled) {
      return;
    }

    commitValue(optionValue);
    closeSelect(true);
  }

  const navigation = useKeyboardNavigation({
    items: navigationItems,
    defaultActiveId: null,
    initialFocus: 'none',
    orientation: 'vertical',
    loop: true,
    disabled,
    activateOnEnter: true,
    activateOnSpace: true,
    onActivate: activateOption,
    onFocusItem: scrollItemIntoView,
  });

  const typeahead = useTypeahead({
    items: navigationItems,

    activeId: isOpen
      ? navigation.activeId
      : selectedValue,

    enabled: !disabled,

    onMatch: (optionValue) => {
      if (isOpen) {
        navigation.setActiveId(optionValue, {
          focus: true,
        });
      } else {
        commitValue(optionValue);
      }
    },
  });

  function initializeNavigation(
    direction: 'first' | 'last' = 'first',
  ) {
    const selected = navigationItems.find(
      (item) =>
        item.id === selectedValue &&
        !item.disabled,
    );

    const fallback =
      direction === 'last'
        ? getLastEnabledItem(navigationItems)
        : getFirstEnabledItem(navigationItems);

    navigation.setActiveId(
      selected?.id ?? fallback?.id ?? null,
      { focus: true },
    );
  }

  function openSelect(
    direction: 'first' | 'last' = 'first',
  ) {
    if (disabled) {
      return;
    }

    typeahead.clear();
    initializeNavigation(direction);
    setOpen(true);
  }

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open, setOpen]);

  useIsomorphicLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    const active = navigationItems.find(
      (item) =>
        item.id === navigation.activeId &&
        !item.disabled,
    );

    if (!active) {
      initializeNavigation();
    }
  });

  // Preserve native form-reset behavior.
  useEffect(() => {
    const native = nativeRef.current;
    const ownerForm = native?.form;

    if (!native || !ownerForm) {
        return;
    }

    const handleReset = (event: Event) => {
        queueMicrotask(() => {
        if (
            event.defaultPrevented ||
            nativeRef.current !== native
        ) {
            return;
        }

        if (value === undefined) {
            setSelectedValue(initialValue);
            native.value = initialValue;
        } else {
            native.value = hasSelection ? selectedValue : '';
        }

        setOpen(false);
        typeahead.clear();
        });
    };

    ownerForm.addEventListener('reset', handleReset);

    return () => {
        ownerForm.removeEventListener('reset', handleReset);
    };
  }, [
    form,
    initialValue,
    value,
    hasSelection,
    selectedValue,
    setSelectedValue,
    setOpen,
    typeahead,
  ]);

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
  ) {
    if (
      disabled ||
      event.defaultPrevented ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    if (event.key === 'Tab') {
      if (isOpen) {
        closeSelect();
      }

      return;
    }

    if (event.key === 'Escape') {
      // Managed FloatingOverlay handles Escape.
      return;
    }

    if (!isOpen) {
      switch (event.key) {
        case 'ArrowDown':
        case 'Enter':
        case ' ':
          event.preventDefault();
          openSelect('first');
          return;

        case 'ArrowUp':
          event.preventDefault();
          openSelect('last');
          return;
      }

      typeahead.handleKeyDown(event);
      return;
    }

    if (
      event.key !== ' ' &&
      typeahead.handleKeyDown(event)
    ) {
      event.stopPropagation();
      return;
    }

    if (navigation.handleKeyDown(event)) {
      typeahead.clear();
      event.stopPropagation();
    }
  }

  function renderOption(
    option: SelectOption,
    groupDisabled = false,
  ) {
    const optionDisabled =
      disabled ||
      groupDisabled ||
      option.disabled === true;

    const selected =
      selectedValue === option.value;

    return (
      <OverlayListItem
        key={option.value}
        ref={(element) => {
          if (element) {
            itemRefs.current.set(
              option.value,
              element as HTMLDivElement,
            );
          } else {
            itemRefs.current.delete(option.value);
          }
        }}
        as="div"
        id={getOptionId(option.value)}
        role="option"
        aria-selected={selected}
        label={option.label}
        description={option.description}
        icon={option.icon}
        active={navigation.isActive(option.value)}
        selected={selected}
        disabled={optionDisabled}
        showCheck={showCheck}
        reserveCheckSpace={showCheck}
        reserveIconSpace={reserveIconSpace}
        onPointerDown={(event) => {
            if (event.pointerType === 'mouse') {
                event.preventDefault();
            }
        }}
        onPointerMove={(event) => {
          if (
            !optionDisabled &&
            event.pointerType !== 'touch' &&
            navigation.activeId !== option.value
          ) {
            navigation.setActiveId(option.value);
          }
        }}
        onActivate={() => {
          if (!optionDisabled) {
            activateOption(option.value);
          }
        }}
      />
    );
  }

  const displayedIcon =
    leftIcon ??
    (
      showSelectedIcon
        ? selectedOption?.icon
        : undefined
    );

  const classes = classNames(
    'os-select',
    `os-select--${size}`,
    fullWidth && 'os-select--full-width',
    disabled && 'os-select--disabled',
    isInvalid && 'os-select--invalid',
    isOpen && 'os-select--open',
    className,
  );

  return (
    <>
      <div
        ref={anchorRef}
        className={classes}
        style={style}
      >
        <select
          {...nativeProps}
          ref={mergedNativeRef}
          className="os-select__native"
          name={name}
          form={form}
          value={hasSelection ? selectedValue : ''}
          disabled={disabled}
          required={required}
          tabIndex={-1}
          aria-hidden="true"
          onInvalid={(event) => {
            nativeProps.onInvalid?.(event);

            event.preventDefault();
            focusTrigger();
          }}
          onChange={(event) => {
            const nextValue = event.currentTarget.value;

            setSelectedValue(nextValue);

            onChange?.(event);
          }}
        >
          <option value="" disabled>
            {placeholder ?? 'Select an option'}
          </option>

          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}

          {groups.map((group, index) => (
            <optgroup
              key={index}
              label={group.label}
              disabled={group.disabled}
            >
              {group.options.map((option) => (
                <option
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>

        <button
          ref={triggerRef}
          id={triggerId}
          type="button"
          className="os-select__trigger"
          role="combobox"
          disabled={disabled}
          autoFocus={autoFocus}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          aria-required={required || undefined}
          aria-invalid={isInvalid || undefined}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={
            isOpen && navigation.activeId !== null
              ? getOptionId(navigation.activeId)
              : undefined
          }
          onClick={() => {
            if (isOpen) {
              closeSelect();
            } else {
              openSelect();
            }
          }}
          onKeyDown={composeEventHandlers(
            onKeyDown,
            handleKeyDown,
          )}
          onFocus={onFocus}
          onBlur={(event) => {
            onBlur?.(event);
            typeahead.clear();
          }}
        >
          {displayedIcon != null && (
            <span
              className="os-select__icon"
              aria-hidden="true"
            >
              {displayedIcon}
            </span>
          )}

          <span
            className={classNames(
              'os-select__value',
              !hasSelection &&
                'os-select__value--placeholder',
            )}
          >
            {selectedOption?.label ??
              placeholder ??
              'Select an option'}
          </span>

          <span
            className="os-select__chevron"
            aria-hidden="true"
          >
            <ChevronIcon />
          </span>
        </button>
      </div>

      <FloatingOverlay
        ref={listboxRef}
        id={listboxId}
        role="listbox"
        aria-label={
          ariaLabel ?? 'Available options'
        }
        aria-labelledby={ariaLabelledBy}
        open={isOpen}
        anchorRef={anchorRef}
        variant="select"
        placement={placement}
        offset={offset}
        matchAnchorWidth={matchAnchorWidth}
        minWidth={matchAnchorWidth ? undefined : 180}
        maxWidth={maxWidth}
        maxHeight={maxHeight}
        constrainSize
        scrollable
        flip
        shift
        escapeKey
        outsidePointer
        outsideFocus
        dismissWhenAnchorHidden
        onAnchorHidden={() => closeSelect()}
        onDismiss={({ reason }) => {
          closeSelect(reason === 'escape');
        }}
        onReadyChange={(ready) => {
          if (ready) {
            focusTrigger();

            if (navigation.activeId !== null) {
              scrollItemIntoView(navigation.activeId);
            }
          }
        }}
        className={classNames(
          'os-select-overlay',
          contentClassName,
        )}
        style={contentStyle}
      >
        <OverlayList size={size}>
          {options.map((option) =>
            renderOption(option),
          )}

          {groups.map((group, index) => {
            const groupId =
              `${listboxId}-group-${index}`;

            return (
              <div
                key={index}
                role="group"
                aria-labelledby={groupId}
              >
                <OverlayListLabel id={groupId}>
                  {group.label}
                </OverlayListLabel>

                {group.options.map((option) =>
                  renderOption(
                    option,
                    group.disabled,
                  ),
                )}
              </div>
            );
          })}

          {allOptions.length === 0 && (
            <div className="os-select-overlay__empty">
              No options available
            </div>
          )}
        </OverlayList>
      </FloatingOverlay>
    </>
  );
});

Select.displayName = 'Select';