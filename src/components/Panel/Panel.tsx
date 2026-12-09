import {
  forwardRef,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import { classNames } from '../../utils/classNames';
import { useControllableState } from '../../hooks/useControllableState';

import type {
  ContainerVariant,
  Spacing,
  Radius,
} from '../../types/components';

import './Panel.scss';

export type PanelVariant = ContainerVariant;
export type PanelPadding = Spacing;
export type PanelRadius = Radius;

export type PanelCollapseIconPosition =
  | 'start'
  | 'end';

export interface PanelProps
  extends HTMLAttributes<HTMLDivElement> {
  variant?: PanelVariant;
  padding?: PanelPadding;
  radius?: PanelRadius;

  header?: ReactNode;
  footer?: ReactNode;

  headerPadding?: PanelPadding;
  contentPadding?: PanelPadding;
  footerPadding?: PanelPadding;

  headerDivider?: boolean;
  footerDivider?: boolean;

  fullWidth?: boolean;

  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;

  onCollapsedChange?: (collapsed: boolean) => void;

  keepMounted?: boolean;
  animated?: boolean;

  collapseIconPosition?: PanelCollapseIconPosition;
  collapseAriaLabel?: string;

  headerActions?: ReactNode;

  headerClassName?: string;
  contentClassName?: string;
  footerClassName?: string;

  headerStyle?: CSSProperties;
  contentStyle?: CSSProperties;
  footerStyle?: CSSProperties;
}

function CollapseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const Panel = forwardRef<
  HTMLDivElement,
  PanelProps
>(function Panel(
  {
    children,
    variant = 'default',
    padding = 'md',
    radius = 'md',

    header,
    footer,

    headerPadding,
    contentPadding,
    footerPadding,

    headerDivider = true,
    footerDivider = true,

    fullWidth = false,

    collapsible = false,
    collapsed: controlledCollapsed,
    defaultCollapsed = false,
    onCollapsedChange,

    keepMounted = true,
    animated = true,

    collapseIconPosition = 'end',
    collapseAriaLabel,

    headerActions,

    className,
    headerClassName,
    contentClassName,
    footerClassName,

    headerStyle,
    contentStyle,
    footerStyle,

    ...props
  },
  ref,
) {
  const contentId = useId();
  const toggleId = useId();

  const [collapsed, setCollapsed] =
    useControllableState<boolean>({
      value: controlledCollapsed,
      defaultValue: defaultCollapsed,
      onChange: onCollapsedChange,
    });

  const isCollapsed = collapsible && collapsed;
  const shouldAnimate = animated && keepMounted;

  const hasHeader =
    header != null ||
    headerActions != null ||
    collapsible;

  const hasFooter = footer != null;

  const shouldRenderBody =
    keepMounted || !isCollapsed;

  function toggleCollapsed() {
    if (collapsible) {
      setCollapsed(!collapsed);
    }
  }

  const classes = classNames(
    'os-panel',
    `os-panel--${variant}`,
    `os-panel--padding-${padding}`,
    `os-panel--radius-${radius}`,
    fullWidth && 'os-panel--full-width',
    collapsible && 'os-panel--collapsible',
    isCollapsed && 'os-panel--collapsed',
    shouldAnimate && 'os-panel--animated',
    className,
  );

  const headerClasses = classNames(
    'os-panel__header',
    headerDivider && 'os-panel__header--divider',
    headerPadding &&
      `os-panel__header--padding-${headerPadding}`,
    headerClassName,
  );

  const contentClasses = classNames(
    'os-panel__content',
    contentPadding &&
      `os-panel__content--padding-${contentPadding}`,
    contentClassName,
  );

  const footerClasses = classNames(
    'os-panel__footer',
    footerDivider && 'os-panel__footer--divider',
    footerPadding &&
      `os-panel__footer--padding-${footerPadding}`,
    footerClassName,
  );

  return (
    <div
      {...props}
      ref={ref}
      className={classes}
      data-collapsed={isCollapsed}
    >
      {hasHeader && (
        <div
          className={headerClasses}
          style={headerStyle}
        >
          {collapsible ? (
            <button
              id={toggleId}
              type="button"
              className={classNames(
                'os-panel__toggle',
                `os-panel__toggle--icon-${collapseIconPosition}`,
              )}
              aria-expanded={!isCollapsed}
              aria-controls={
                shouldRenderBody ? contentId : undefined
              }
              aria-label={
                collapseAriaLabel ??
                (
                  typeof header === 'string'
                    ? undefined
                    : isCollapsed
                      ? 'Expand panel'
                      : 'Collapse panel'
                )
              }
              onClick={toggleCollapsed}
            >
              <span className="os-panel__header-label">
                {header ?? 'Panel'}
              </span>

              <span
                className="os-panel__collapse-icon"
                aria-hidden="true"
              >
                <CollapseIcon />
              </span>
            </button>
          ) : (
            <div className="os-panel__header-label">
              {header}
            </div>
          )}

          {headerActions != null && (
            <div className="os-panel__header-actions">
              {headerActions}
            </div>
          )}
        </div>
      )}

      {shouldRenderBody && (
        <div
          id={contentId}
          className="os-panel__body"
          role={collapsible ? 'region' : undefined}
          aria-labelledby={
            collapsible ? toggleId : undefined
          }
          aria-hidden={isCollapsed || undefined}
          inert={isCollapsed}
        >
          <div className="os-panel__body-inner">
            <div
              className={contentClasses}
              style={contentStyle}
            >
              {children}
            </div>

            {hasFooter && (
              <div
                className={footerClasses}
                style={footerStyle}
              >
                {footer}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

Panel.displayName = 'Panel';