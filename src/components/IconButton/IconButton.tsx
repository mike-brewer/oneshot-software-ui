import {
  forwardRef,
  type ReactNode,
} from 'react';

import { Button } from '../Button/Button';
import type { ButtonProps } from '../Button/Button';

import { classNames } from '../../utils/classNames';

import './IconButton.scss';

export interface IconButtonProps
  extends Omit<
    ButtonProps,
    | 'children'
    | 'leftIcon'
    | 'rightIcon'
    | 'fullWidth'
    | 'aria-label'
  > {
  icon: ReactNode;

  'aria-label': string;

  tooltipDelay?: number;
}

export const IconButton = forwardRef<
  HTMLButtonElement,
  IconButtonProps
>(function IconButton(
  {
    icon,

    'aria-label': ariaLabel,

    size = 'md',
    variant = 'secondary',
    loading = false,
    tooltipDelay,

    tooltip,
    title,

    className,

    ...props
  },
  ref,
) {
  const classes = classNames(
    'os-icon-button',
    `os-icon-button--${size}`,
    className,
  );

  const resolvedTooltip =
    tooltip === undefined
      ? title ?? ariaLabel
      : tooltip;

  return (
    <Button
      {...props}
      ref={ref}
      size={size}
      variant={variant}
      loading={loading}
      className={classes}
      aria-label={ariaLabel}
      tooltip={resolvedTooltip}
      tooltipDelay={tooltipDelay}
      title={
        resolvedTooltip === false
            ? undefined
            : title
        }
    >
      {!loading && (
        <span
          className="os-icon-button__icon"
          aria-hidden="true"
        >
          {icon}
        </span>
      )}
    </Button>
  );
});

IconButton.displayName = 'IconButton';