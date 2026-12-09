import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import './Switch.scss';

export type SwitchSize = 'sm' | 'md' | 'lg';

export type SwitchLabelPosition = 'left' | 'right';

export interface SwitchProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'size' | 'type' | 'role' | 'children'
  > {
  size?: SwitchSize;
  label?: ReactNode;
  labelPosition?: SwitchLabelPosition;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = forwardRef<
  HTMLInputElement,
  SwitchProps
>(
  (
    {
      size = 'md',
      label,
      labelPosition = 'right',
      disabled = false,
      className,
      onChange,
      onCheckedChange,
      ...props
    },
    ref,
  ) => {
    const classes = [
      'os-switch',
      `os-switch--${size}`,
      `os-switch--label-${labelPosition}`,
      disabled && 'os-switch--disabled',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <label className={classes}>
        <span className="os-switch__control">
          <input
            {...props}
            ref={ref}
            type="checkbox"
            role="switch"
            disabled={disabled}
            className="os-switch__input"
            onChange={(event) => {
              const checked = event.currentTarget.checked;

              onChange?.(event);
              onCheckedChange?.(checked);
            }}
          />

          <span
            className="os-switch__track"
            aria-hidden="true"
          >
            <span className="os-switch__thumb" />
          </span>
        </span>

        {label != null && (
          <span className="os-switch__label">
            {label}
          </span>
        )}
      </label>
    );
  },
);

Switch.displayName = 'Switch';