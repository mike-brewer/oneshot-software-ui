import {
  forwardRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';

import { Tooltip } from '../Tooltip/Tooltip';
import type { TooltipPlacement } from '../Tooltip/Tooltip';

import { classNames } from '../../utils/classNames';
import type { ComponentSize } from '../../types/components';

import './Button.scss';

export type ButtonSize = ComponentSize;

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger';

export interface ButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'size'
  > {
  variant?: ButtonVariant;
  size?: ButtonSize;

  loading?: boolean;
  fullWidth?: boolean;

  leftIcon?: ReactNode;
  rightIcon?: ReactNode;

  tooltip?: ReactNode;
  tooltipShortcut?: string;
  tooltipPlacement?: TooltipPlacement;
  tooltipDelay?: number;
}

function ButtonSpinner() {
  return (
    <span
      className="os-button__spinner"
      aria-hidden="true"
    />
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonProps
>(function Button(
  {
    children,
    variant = 'primary',
    size = 'md',

    loading = false,
    fullWidth = false,
    disabled = false,

    leftIcon,
    rightIcon,

    tooltip,
    tooltipShortcut,
    tooltipPlacement = 'top',
    tooltipDelay = 400,

    type = 'button',
    className,
    title,

    ...props
  },
  ref,
) {
  const hasTooltip =
    tooltip !== undefined &&
    tooltip !== null &&
    typeof tooltip !== 'boolean' &&
    tooltip !== '';

  const isDisabled = disabled || loading;

  const classes = classNames(
    'os-button',
    `os-button--${variant}`,
    `os-button--${size}`,
    fullWidth && 'os-button--full-width',
    loading && 'os-button--loading',
    className,
  );

  const button = (
    <button
      {...props}
      ref={ref}
      type={type}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading ? true : props['aria-busy']}
      title={hasTooltip ? undefined : title}
    >
      {loading ? (
        <ButtonSpinner />
      ) : (
        leftIcon != null && (
          <span
            className="os-button__icon"
            aria-hidden="true"
          >
            {leftIcon}
          </span>
        )
      )}

      {children != null && (
        <span className="os-button__label">
          {children}
        </span>
      )}

      {!loading && rightIcon != null && (
        <span
          className="os-button__icon"
          aria-hidden="true"
        >
          {rightIcon}
        </span>
      )}
    </button>
  );

  if (!hasTooltip) {
    return button;
  }

  const tooltipContent = tooltipShortcut ? (
    <span className="os-button-tooltip">
      <span className="os-button-tooltip__label">
        {tooltip}
      </span>

      <kbd className="os-button-tooltip__shortcut">
        {tooltipShortcut}
      </kbd>
    </span>
  ) : (
    tooltip
  );

  return (
    <Tooltip
      content={tooltipContent}
      placement={tooltipPlacement}
      delay={tooltipDelay}
      className={classNames(
        'os-button-tooltip-trigger',
        fullWidth &&
          'os-button-tooltip-trigger--full-width',
        isDisabled &&
          'os-button-tooltip-trigger--disabled',
      )}
    >
      {button}
    </Tooltip>
  );
});

Button.displayName = 'Button';