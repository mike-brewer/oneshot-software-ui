import {
  forwardRef,
  type HTMLAttributes,
} from 'react';

import {
  classNames,
} from '../../utils/classNames';

export interface OverlayListSeparatorProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children'
  > {
  decorative?: boolean;
}

/**
 * Visual separator between overlay list items
 * or groups of items.
 */
export const OverlayListSeparator =
  forwardRef<
    HTMLDivElement,
    OverlayListSeparatorProps
  >(function OverlayListSeparator(
    {
      decorative = true,

      className,

      ...props
    },

    ref,
  ) {
    const classes = classNames(
      'os-overlay-list__separator',

      className,
    );

    return (
      <div
        {...props}
        ref={ref}
        className={classes}
        role={
          decorative
            ? 'presentation'
            : 'separator'
        }
        aria-hidden={
          decorative
            ? true
            : undefined
        }
        aria-orientation={
          decorative
            ? undefined
            : 'horizontal'
        }
      />
    );
  });

OverlayListSeparator.displayName =
  'OverlayListSeparator';