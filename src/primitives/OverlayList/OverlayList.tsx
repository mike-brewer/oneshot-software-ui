import {
  forwardRef,
  type HTMLAttributes,
} from 'react';

import {
  classNames,
} from '../../utils/classNames';

import type {
  ComponentSize,
} from '../../types/components';

import './OverlayList.scss';

export type OverlayListSize =
  ComponentSize;

export interface OverlayListProps
  extends HTMLAttributes<HTMLDivElement> {
  size?: OverlayListSize;

  fullWidth?: boolean;
}

/**
 * Internal visual container for overlay lists.
 *
 * The consumer supplies the accessibility role
 * and owns keyboard navigation.
 */
export const OverlayList =
  forwardRef<
    HTMLDivElement,
    OverlayListProps
  >(function OverlayList(
    {
      size = 'md',

      fullWidth = true,

      className,

      children,

      ...props
    },

    ref,
  ) {
    const classes = classNames(
      'os-overlay-list',

      `os-overlay-list--${size}`,

      fullWidth &&
        'os-overlay-list--full-width',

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

OverlayList.displayName =
  'OverlayList';