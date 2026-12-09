import {
  forwardRef,
  useId,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import './SegmentedControl.scss';

export type SegmentedControlSize =
  | 'sm'
  | 'md'
  | 'lg';

export type SegmentedControlVariant =
  | 'default'
  | 'primary';

export interface SegmentedControlOption {
  value: string;

  label?: ReactNode;
  icon?: ReactNode;

  disabled?: boolean;

  title?: string;
  ariaLabel?: string;
}

export interface SegmentedControlProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'onChange' | 'children' | 'role'
  > {
  size?: SegmentedControlSize;
  variant?: SegmentedControlVariant;

  options: SegmentedControlOption[];

  value?: string;
  defaultValue?: string;

  name?: string;

  disabled?: boolean;
  fullWidth?: boolean;

  onValueChange?: (value: string) => void;
}

export const SegmentedControl = forwardRef<
  HTMLDivElement,
  SegmentedControlProps
>(
  (
    {
      size = 'md',
      variant = 'default',

      options,

      value,
      defaultValue,

      name,

      disabled = false,
      fullWidth = false,

      className,

      onValueChange,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();

    const groupName =
      name ?? `os-segmented-${generatedId}`;

    const firstEnabledOption = options.find(
      (option) => !option.disabled,
    );

    const [internalValue, setInternalValue] =
      useState(
        () =>
          defaultValue ??
          firstEnabledOption?.value,
      );

    const isControlled = value !== undefined;

    const currentValue = isControlled
      ? value
      : internalValue;

    function handleValueChange(
      nextValue: string,
    ) {
      if (disabled) {
        return;
      }

      if (!isControlled) {
        setInternalValue(nextValue);
      }

      if (nextValue !== currentValue) {
        onValueChange?.(nextValue);
      }
    }

    const classes = [
      'os-segmented-control',
      `os-segmented-control--${size}`,
      `os-segmented-control--${variant}`,
      disabled &&
        'os-segmented-control--disabled',
      fullWidth &&
        'os-segmented-control--full-width',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        {...props}
        ref={ref}
        role="radiogroup"
        aria-disabled={disabled || undefined}
        className={classes}
      >
        {options.map((option) => {
          const isDisabled =
            disabled || !!option.disabled;

          const itemClasses = [
            'os-segmented-control__item',
            isDisabled &&
              'os-segmented-control__item--disabled',
            option.label == null &&
              'os-segmented-control__item--icon-only',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <label
              key={option.value}
              className={itemClasses}
              title={option.title}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={
                  currentValue === option.value
                }
                disabled={isDisabled}
                aria-label={
                  option.ariaLabel ??
                  (option.label == null
                    ? option.title ?? option.value
                    : undefined)
                }
                className="os-segmented-control__input"
                onChange={(event) => {
                  if (
                    event.currentTarget.checked
                  ) {
                    handleValueChange(
                      option.value,
                    );
                  }
                }}
              />

              <span className="os-segmented-control__segment">
                {option.icon != null && (
                  <span
                    className="os-segmented-control__icon"
                    aria-hidden="true"
                  >
                    {option.icon}
                  </span>
                )}

                {option.label != null && (
                  <span className="os-segmented-control__label">
                    {option.label}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    );
  },
);

SegmentedControl.displayName = 'SegmentedControl';