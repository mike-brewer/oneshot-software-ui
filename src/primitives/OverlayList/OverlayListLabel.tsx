import {
  forwardRef,
  type HTMLAttributes,
} from 'react';

import {
  classNames,
} from '../../utils/classNames';

export interface OverlayListLabelProps
  extends HTMLAttributes<HTMLDivElement> {}

/**
 * Noninteractive visual label for an
 * overlay list or group of items.
 */
export const OverlayListLabel =
  forwardRef<
    HTMLDivElement,
    OverlayListLabelProps
  >(function OverlayListLabel(
    {
      children,

      className,

      ...props
    },

    ref,
  ) {
    const classes = classNames(
      'os-overlay-list__label',

      className,
    );

    return (
      <div
        {...props}
        ref={ref}
        className={classes}
      >
        {children}
      </div>
    );
  });

OverlayListLabel.displayName =
  'OverlayListLabel';