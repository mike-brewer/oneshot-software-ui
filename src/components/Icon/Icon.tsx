import {
  forwardRef,
  type CSSProperties,
  type HTMLAttributes,
} from 'react';

import { classNames } from '../../utils/classNames';

import './Icon.scss';

const iconPresetSizes = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const;

export type IconPresetSize =
  (typeof iconPresetSizes)[number];

export type IconSize =
  | IconPresetSize
  | string
  | number;

interface IconStyle extends CSSProperties {
  '--os-icon-weight'?: number;
  '--os-icon-grade'?: number;
  '--os-icon-custom-size'?: string;
}

function isIconPresetSize(
  size: IconSize,
): size is IconPresetSize {
  return (
    typeof size === 'string' &&
    (
      iconPresetSizes as readonly string[]
    ).includes(size)
  );
}

export interface IconProps
  extends Omit<
    HTMLAttributes<HTMLSpanElement>,
    'children'
  > {
  name: string;
  size?: IconSize;
  filled?: boolean;
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700;
  grade?: -25 | 0 | 200;
}

export const Icon = forwardRef<
  HTMLSpanElement,
  IconProps
>(function Icon(
  {
    name,
    size = 'md',
    filled = false,
    weight = 200,
    grade = 0,
    className,
    style,
    ...props
  },
  ref,
) {
  const presetSize = isIconPresetSize(size)
    ? size
    : undefined;

  const classes = classNames(
    'os-icon',
    filled ? 'filled-icon' : 'unfilled-icon',
    presetSize
      ? `os-icon--${presetSize}`
      : 'os-icon--custom',
    className,
  );

  const iconStyle: IconStyle = {
    ...style,
    '--os-icon-weight': weight,
    '--os-icon-grade': grade,
    ...(presetSize
      ? {}
      : {
          '--os-icon-custom-size':
            typeof size === 'number'
              ? `${size}px`
              : size,
        }),
  };

  return (
    <span
      {...props}
      ref={ref}
      className={classes}
      style={iconStyle}
      role="img"
      aria-hidden="true"
    >
      {name}
    </span>
  );
});

Icon.displayName = 'Icon';
