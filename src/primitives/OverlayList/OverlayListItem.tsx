import {
  forwardRef,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';

import {
  classNames,
} from '../../utils/classNames';

import {
  composeEventHandlers,
} from '../../utils/composeEventHandlers';

export type OverlayListItemElement =
  | HTMLButtonElement
  | HTMLDivElement;

export type OverlayListItemAs =
  | 'button'
  | 'div';

export interface OverlayListItemProps
  extends Omit<
    HTMLAttributes<HTMLElement>,
    'children'
  > {
  as?: OverlayListItemAs;

  label: ReactNode;

  description?: ReactNode;

  icon?: ReactNode;

  trailing?: ReactNode;

  shortcut?: string;

  active?: boolean;

  selected?: boolean;

  disabled?: boolean;

  danger?: boolean;

  showCheck?: boolean;

  reserveIconSpace?: boolean;

  reserveCheckSpace?: boolean;

  onActivate?: (
    event: MouseEvent<HTMLElement>,
  ) => void;
}

// --------------------------------------------------
// Internal selected indicator
// --------------------------------------------------

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M3.25 8.25 6.5 11.5 12.75 4.75"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --------------------------------------------------
// Overlay list item
// --------------------------------------------------

export const OverlayListItem =
  forwardRef<
    OverlayListItemElement,
    OverlayListItemProps
  >(function OverlayListItem(
    {
      as = 'button',

      label,

      description,

      icon,

      trailing,

      shortcut,

      active = false,

      selected = false,

      disabled = false,

      danger = false,

      showCheck = true,

      reserveIconSpace = false,

      reserveCheckSpace = false,

      onActivate,

      onClick,

      className,

      tabIndex,

      ...props
    },

    ref,
  ) {
    // ----------------------------------------------
    // Appearance
    // ----------------------------------------------

    const classes = classNames(
      'os-overlay-list__item',

      active &&
        'os-overlay-list__item--active',

      selected &&
        'os-overlay-list__item--selected',

      disabled &&
        'os-overlay-list__item--disabled',

      danger &&
        'os-overlay-list__item--danger',

      description != null &&
        'os-overlay-list__item--has-description',

      className,
    );

    const hasIcon =
      icon != null ||
      reserveIconSpace;

    const hasCheck =
      showCheck &&
      (
        selected ||
        reserveCheckSpace
      );

    // ----------------------------------------------
    // Interaction
    // ----------------------------------------------

    const isDisabled =
      disabled ||
      props['aria-disabled'] === true ||
      props['aria-disabled'] === 'true';

    function handleClick(
      event: MouseEvent<HTMLElement>,
    ) {
      if (isDisabled) {
        event.preventDefault();

        event.stopPropagation();

        return;
      }

      composeEventHandlers(
        onClick,

        onActivate,
      )(event);
    }

    // ----------------------------------------------
    // Shared contents
    // ----------------------------------------------

    const content = (
      <>
        {hasIcon && (
          <span
            className="
              os-overlay-list__item-icon
            "
            aria-hidden="true"
          >
            {icon}
          </span>
        )}

        <span
          className="
            os-overlay-list__item-body
          "
        >
          <span
            className="
              os-overlay-list__item-label
            "
          >
            {label}
          </span>

          {description != null && (
            <span
              className="
                os-overlay-list__item-description
              "
            >
              {description}
            </span>
          )}
        </span>

        {shortcut && (
          <span
            className="
              os-overlay-list__item-shortcut
            "
            aria-hidden="true"
          >
            {shortcut}
          </span>
        )}

        {trailing != null && (
          <span
            className="
              os-overlay-list__item-trailing
            "
          >
            {trailing}
          </span>
        )}

        {hasCheck && (
          <span
            className="
              os-overlay-list__item-check
            "
            aria-hidden="true"
          >
            {selected && <CheckIcon />}
          </span>
        )}
      </>
    );

    // ----------------------------------------------
    // Non-button rendering
    //
    // Useful for listbox options whose focus
    // is managed through aria-activedescendant.
    // ----------------------------------------------

    if (as === 'div') {
      return (
        <div
          {...props}
          ref={
            ref as Ref<HTMLDivElement>
          }
          className={classes}
          tabIndex={
            isDisabled
              ? -1
              : tabIndex
          }
          aria-disabled={
            isDisabled
              ? true
              : undefined
          }
          data-active={
            active
              ? 'true'
              : 'false'
          }
          data-selected={
            selected
              ? 'true'
              : 'false'
          }
          onClick={handleClick}
        >
          {content}
        </div>
      );
    }

    // ----------------------------------------------
    // Native button rendering
    //
    // Useful for menu items and action lists.
    // ----------------------------------------------

    return (
      <button
        {...props}
        ref={
          ref as Ref<HTMLButtonElement>
        }
        type="button"
        className={classes}
        disabled={isDisabled}
        tabIndex={
          isDisabled
            ? -1
            : tabIndex
        }
        aria-disabled={
          isDisabled
            ? true
            : undefined
        }
        data-active={
          active
            ? 'true'
            : 'false'
        }
        data-selected={
          selected
            ? 'true'
            : 'false'
        }
        onClick={handleClick}
      >
        {content}
      </button>
    );
  });

OverlayListItem.displayName =
  'OverlayListItem';