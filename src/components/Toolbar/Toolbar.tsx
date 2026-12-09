import {
  forwardRef,
  useMemo,
  type HTMLAttributes,
} from 'react';

import {
  ToolbarContext,
  useToolbarContext,
} from './ToolbarContext';

import { classNames } from '../../utils/classNames';

import type {
  ComponentSize,
  Orientation,
  Alignment,
  Justification,
  ContainerVariant,
} from '../../types/components';

import './Toolbar.scss';

export type ToolbarSize = ComponentSize;
export type ToolbarOrientation = Orientation;
export type ToolbarVariant = ContainerVariant;
export type ToolbarAlignment = Alignment;
export type ToolbarJustification = Justification;

export interface ToolbarProps
  extends HTMLAttributes<HTMLDivElement> {
  orientation?: ToolbarOrientation;
  variant?: ToolbarVariant;
  size?: ToolbarSize;
  align?: ToolbarAlignment;
  justify?: ToolbarJustification;
  wrap?: boolean;
  fullWidth?: boolean;
}

export interface ToolbarGroupProps
  extends HTMLAttributes<HTMLDivElement> {
  orientation?: ToolbarOrientation;
  size?: ToolbarSize;
}

export interface ToolbarSpacerProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children'
  > {}

export const Toolbar = forwardRef<
  HTMLDivElement,
  ToolbarProps
>(function Toolbar(
  {
    children,
    orientation = 'horizontal',
    variant = 'default',
    size = 'md',
    align = 'center',
    justify = 'start',
    wrap = false,
    fullWidth = false,
    className,
    role = 'group',
    ...props
  },
  ref,
) {
  const contextValue = useMemo(
    () => ({
      orientation,
      size,
    }),
    [orientation, size],
  );

  const classes = classNames(
    'os-toolbar',
    `os-toolbar--${orientation}`,
    `os-toolbar--${variant}`,
    `os-toolbar--${size}`,
    `os-toolbar--align-${align}`,
    `os-toolbar--justify-${justify}`,
    wrap && 'os-toolbar--wrap',
    fullWidth && 'os-toolbar--full-width',
    className,
  );

  return (
    <ToolbarContext.Provider value={contextValue}>
      <div
        {...props}
        ref={ref}
        role={role}
        className={classes}
      >
        {children}
      </div>
    </ToolbarContext.Provider>
  );
});

Toolbar.displayName = 'Toolbar';

export const ToolbarGroup = forwardRef<
  HTMLDivElement,
  ToolbarGroupProps
>(function ToolbarGroup(
  {
    children,
    orientation,
    size,
    className,
    role = 'group',
    ...props
  },
  ref,
) {
  const parent = useToolbarContext();

  const resolvedOrientation =
    orientation ?? parent.orientation;

  const resolvedSize =
    size ?? parent.size;

  const contextValue = useMemo(
    () => ({
      orientation: resolvedOrientation,
      size: resolvedSize,
    }),
    [resolvedOrientation, resolvedSize],
  );

  return (
    <ToolbarContext.Provider value={contextValue}>
      <div
        {...props}
        ref={ref}
        role={role}
        className={classNames(
          'os-toolbar-group',
          `os-toolbar-group--${resolvedOrientation}`,
          `os-toolbar-group--${resolvedSize}`,
          className,
        )}
      >
        {children}
      </div>
    </ToolbarContext.Provider>
  );
});

ToolbarGroup.displayName = 'ToolbarGroup';

export const ToolbarSpacer = forwardRef<
  HTMLDivElement,
  ToolbarSpacerProps
>(function ToolbarSpacer(
  { className, ...props },
  ref,
) {
  return (
    <div
      {...props}
      ref={ref}
      aria-hidden="true"
      className={classNames(
        'os-toolbar-spacer',
        className,
      )}
    />
  );
});

ToolbarSpacer.displayName = 'ToolbarSpacer';