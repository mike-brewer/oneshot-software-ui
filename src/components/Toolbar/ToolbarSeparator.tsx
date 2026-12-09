import { forwardRef } from 'react';

import { Separator } from '../Separator';
import type { SeparatorProps } from '../Separator';

import { useToolbarContext } from './ToolbarContext';
import { classNames } from '../../utils/classNames';

export interface ToolbarSeparatorProps
  extends SeparatorProps {}

export const ToolbarSeparator = forwardRef<
  HTMLDivElement,
  ToolbarSeparatorProps
>(function ToolbarSeparator(
  {
    orientation,
    spacing = 'sm',
    decorative = true,
    className,
    ...props
  },
  ref,
) {
  const toolbar = useToolbarContext();

  const resolvedOrientation =
    orientation ??
    (toolbar.orientation === 'horizontal'
      ? 'vertical'
      : 'horizontal');

  return (
    <Separator
      {...props}
      ref={ref}
      orientation={resolvedOrientation}
      spacing={spacing}
      decorative={decorative}
      className={classNames(
        'os-toolbar-separator',
        className,
      )}
    />
  );
});

ToolbarSeparator.displayName = 'ToolbarSeparator';