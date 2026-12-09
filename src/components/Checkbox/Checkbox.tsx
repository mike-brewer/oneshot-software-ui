import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import './Checkbox.scss';

export type CheckboxSize = 'sm' | 'md' | 'lg';

export type CheckboxLabelPosition = 'left' | 'right';

export interface CheckboxProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'role' | 'children'
  > {
  size?: CheckboxSize;

  label?: ReactNode;
  labelPosition?: CheckboxLabelPosition;

  indeterminate?: boolean;
  invalid?: boolean;

  onCheckedChange?: (checked: boolean) => void;
}

export const Checkbox = forwardRef<
  HTMLInputElement,
  CheckboxProps
>(
  (
    {
      size = 'md',

      label,
      labelPosition = 'right',

      indeterminate = false,
      invalid = false,
      disabled = false,

      className,

      onChange,
      onCheckedChange,

      'aria-invalid': ariaInvalid,

      ...props
    },
    ref,
  ) => {
    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(
      ref,
      () => inputRef.current!,
      [],
    );

    useLayoutEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate =
          indeterminate;
      }
    });

    const isInvalid =
      invalid ||
      ariaInvalid === true ||
      ariaInvalid === 'true' ||
      ariaInvalid === 'grammar' ||
      ariaInvalid === 'spelling';

    const classes = [
      'os-checkbox',
      `os-checkbox--${size}`,
      `os-checkbox--label-${labelPosition}`,
      disabled && 'os-checkbox--disabled',
      isInvalid && 'os-checkbox--invalid',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <label className={classes}>
        <span className="os-checkbox__control">
          <input
            {...props}
            ref={inputRef}
            type="checkbox"
            className="os-checkbox__input"
            disabled={disabled}
            aria-invalid={
              invalid ? true : ariaInvalid
            }
            onChange={(event) => {
              const checked =
                event.currentTarget.checked;

              event.currentTarget.indeterminate =
                indeterminate;

              onChange?.(event);
              onCheckedChange?.(checked);
            }}
          />

          <span
            className="os-checkbox__box"
            aria-hidden="true"
          >
            <svg
              className="os-checkbox__check"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>

            <svg
              className="os-checkbox__mixed"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            >
              <path d="M5 12h14" />
            </svg>
          </span>
        </span>

        {label != null && (
          <span className="os-checkbox__label">
            {label}
          </span>
        )}
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';