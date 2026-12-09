import {
  forwardRef,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import './Separator.scss';

export type SeparatorOrientation =
  | 'horizontal'
  | 'vertical';

export type SeparatorSize =
  | 'sm'
  | 'md'
  | 'lg';

export type SeparatorSpacing =
  | 'none'
  | 'sm'
  | 'md'
  | 'lg';

export type SeparatorVariant =
  | 'solid'
  | 'dashed'
  | 'dotted';

export type SeparatorLabelPosition =
  | 'start'
  | 'center'
  | 'end';

export interface SeparatorProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'role'
  > {
  orientation?: SeparatorOrientation;
  size?: SeparatorSize;
  spacing?: SeparatorSpacing;
  variant?: SeparatorVariant;

  label?: ReactNode;
  labelPosition?: SeparatorLabelPosition;

  decorative?: boolean;
}

export const Separator = forwardRef<
  HTMLDivElement,
  SeparatorProps
>(
  (
    {
      orientation = 'horizontal',
      size = 'sm',
      spacing = 'none',
      variant = 'solid',

      label,
      labelPosition = 'center',

      decorative = true,

      className,

      ...props
    },
    ref,
  ) => {
    const hasLabel =
      label != null &&
      orientation === 'horizontal';

    const classes = [
      'os-separator',
      `os-separator--${orientation}`,
      `os-separator--${size}`,
      `os-separator--spacing-${spacing}`,
      `os-separator--${variant}`,

      hasLabel &&
        'os-separator--has-label',

      hasLabel &&
        `os-separator--label-${labelPosition}`,

      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        {...props}
        ref={ref}
        className={classes}
        role={
          decorative
            ? undefined
            : 'separator'
        }
        aria-hidden={
          decorative && !hasLabel
            ? true
            : undefined
        }
        aria-orientation={
          decorative
            ? undefined
            : orientation
        }
      >
        {hasLabel ? (
          <>
            <span
              className="os-separator__line os-separator__line--before"
              aria-hidden="true"
            />

            <span className="os-separator__label">
              {label}
            </span>

            <span
              className="os-separator__line os-separator__line--after"
              aria-hidden="true"
            />
          </>
        ) : (
          <span
            className="os-separator__line"
            aria-hidden="true"
          />
        )}
      </div>
    );
  },
);

Separator.displayName = 'Separator';