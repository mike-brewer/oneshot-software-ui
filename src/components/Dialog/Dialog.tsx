import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type DialogHTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react';

import { createPortal } from 'react-dom';

import { IconButton } from '../IconButton';

import { classNames } from '../../utils/classNames';

import {
  getOverlayRoot,
} from '../../utils/getOverlayRoot';

import {
  useLatestRef,
} from '../../hooks/useLatestRef';

import {
  useMergedRefs,
} from '../../hooks/useMergedRefs';

import {
  useOverlayRegistration,
} from '../../hooks/useOverlayRegistration';

import {
  getOverlayManager,
} from '../../overlays/getOverlayManager';

import './Dialog.scss';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined'
    ? useLayoutEffect
    : useEffect;

// --------------------------------------------------
// Types
// --------------------------------------------------

export type DialogSize =
  | 'sm'
  | 'md'
  | 'lg'
  | 'xl'
  | 'full';

export interface DialogProps
  extends Omit<
    DialogHTMLAttributes<HTMLDialogElement>,
    'open' | 'title' | 'onClose'
  > {
  open: boolean;

  onOpenChange: (
    open: boolean,
  ) => void;

  title?: ReactNode;

  description?: ReactNode;

  footer?: ReactNode;

  size?: DialogSize;

  showCloseButton?: boolean;

  closeOnEscape?: boolean;

  closeOnBackdrop?: boolean;

  headerDivider?: boolean;

  footerDivider?: boolean;

  headerClassName?: string;

  contentClassName?: string;

  footerClassName?: string;

  headerStyle?: CSSProperties;

  contentStyle?: CSSProperties;

  footerStyle?: CSSProperties;

  portalContainer?: HTMLElement | null;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function getActiveHTMLElement(
  doc: Document,
): HTMLElement | null {
  const element = doc.activeElement;

  const constructor =
    doc.defaultView?.HTMLElement;

  return (
    constructor &&
    element instanceof constructor
  )
    ? element
    : null;
}

function mergeIds(
  ...values: Array<string | undefined>
): string | undefined {
  const ids = new Set<string>();

  for (const value of values) {
    for (const id of value?.split(/\s+/) ?? []) {
      if (id) {
        ids.add(id);
      }
    }
  }

  return ids.size > 0
    ? [...ids].join(' ')
    : undefined;
}

function restorePreviousFocus(
  dialog: HTMLDialogElement,
  previous: HTMLElement | null,
) {
  if (
    !previous?.isConnected ||
    dialog.contains(previous)
  ) {
    return;
  }

  const doc = dialog.ownerDocument;

  const active = doc.activeElement;

  // Native dialog.close() may already have
  // restored focus to an appropriate element.

  const canRestore =
    active === null ||
    active === doc.body ||
    active === doc.documentElement ||
    !active.isConnected ||
    dialog.contains(active);

  if (canRestore) {
    previous.focus({
      preventScroll: true,
    });
  }
}

function isBackdropInteraction(
  event:
    | PointerEvent<HTMLDialogElement>
    | MouseEvent<HTMLDialogElement>,
): boolean {
  if (event.target !== event.currentTarget) {
    return false;
  }

  const rect =
    event.currentTarget.getBoundingClientRect();

  return (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

// --------------------------------------------------
// Dialog
// --------------------------------------------------

export const Dialog = forwardRef<
  HTMLDialogElement,
  DialogProps
>(function Dialog(
  {
    open,

    onOpenChange,

    title,

    description,

    footer,

    children,

    size = 'md',

    showCloseButton = true,

    closeOnEscape = true,

    closeOnBackdrop = true,

    headerDivider = true,

    footerDivider = true,

    headerClassName,

    contentClassName,

    footerClassName,

    headerStyle,

    contentStyle,

    footerStyle,

    portalContainer,

    className,

    style,

    onCancel,

    onPointerDown,

    onPointerCancel,

    onClick,

    onKeyDown,

    ...props
  },

  forwardedRef,
) {
  // ----------------------------------------------
  // IDs and refs
  // ----------------------------------------------

  const titleId = useId();

  const descriptionId = useId();

  const dialogRef =
    useRef<HTMLDialogElement>(null);

  const mergedRef = useMergedRefs(
    dialogRef,
    forwardedRef,
  );

  const previousFocusRef =
    useRef<HTMLElement | null>(null);

  const backdropPressRef =
    useRef(false);

  const openRef =
    useLatestRef(open);

  const onOpenChangeRef =
    useLatestRef(onOpenChange);

  const portalContainerRef =
    useLatestRef(portalContainer);

  // ----------------------------------------------
  // Stable portal host
  // ----------------------------------------------

  const [portalHost, setPortalHost] =
    useState<HTMLDivElement | null>(null);

  useIsomorphicLayoutEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const doc =
      portalContainerRef.current
        ?.ownerDocument ??
      document;

    const host =
      doc.createElement('div');

    host.setAttribute(
      'data-os-dialog-host',
      '',
    );

    host.style.display = 'contents';

    const root = getOverlayRoot(
      null,
      {
        ownerDocument: doc,

        container:
          portalContainerRef.current,
      },
    );

    root.appendChild(host);

    setPortalHost(host);

    return () => {
      host.remove();
    };
  }, [portalContainerRef]);

  // ----------------------------------------------
  // Native modal lifecycle
  //
  // This effect runs before overlay registration.
  // ----------------------------------------------

  useIsomorphicLayoutEffect(() => {
    const dialog = dialogRef.current;

    if (
      !dialog ||
      !portalHost ||
      !open
    ) {
      return;
    }

    const doc = dialog.ownerDocument;

    const manager =
      getOverlayManager(doc);

    const previous =
      getActiveHTMLElement(doc);

    previousFocusRef.current =
      previous;

    const activeModal =
      manager?.getActiveModalElement();

    // Prefer the existing modal scope when
    // opening a nested Dialog.

    const anchor =
      activeModal &&
      activeModal !== dialog
        ? (
            previous &&
            activeModal.contains(previous)
              ? previous
              : activeModal
          )
        : previous;

    const root = getOverlayRoot(
      anchor,
      {
        ownerDocument: doc,

        container:
          portalContainerRef.current,
      },
    );

    // Never move our host into its own
    // descendant or into another document.

    if (
      root.ownerDocument === doc &&
      !portalHost.contains(root) &&
      portalHost.parentElement !== root
    ) {
      root.appendChild(portalHost);
    }

    backdropPressRef.current = false;

    if (!dialog.open) {
      dialog.showModal();
    }

    return () => {
      backdropPressRef.current = false;

      if (dialog.open) {
        dialog.close();
      }

      restorePreviousFocus(
        dialog,
        previousFocusRef.current,
      );

      previousFocusRef.current = null;
    };
  }, [
    open,
    portalHost,
    portalContainerRef,
  ]);

  // ----------------------------------------------
  // Modal registration — Part 7A
  // ----------------------------------------------

  const registration =
    useOverlayRegistration({
      open:
        open &&
        portalHost !== null,

      kind: 'dialog',

      elementRef: dialogRef,

      // Parent relationships can be inferred
      // from the Dialog's portal location.

      modal: true,

      dismissPolicy: {
        escape: closeOnEscape,

        outsidePointer: closeOnBackdrop,

        outsideFocus: false,
      },

      ownerDocument:
        portalHost?.ownerDocument,
    });

  // ----------------------------------------------
  // Native cancel behavior
  // ----------------------------------------------

  function requestClose() {
    if (openRef.current) {
      onOpenChangeRef.current(false);
    }
  }

  // ----------------------------------------------
  // Section preparation
  // ----------------------------------------------

  const hasTitle =
    title != null;

  const hasDescription =
    description != null;

  const hasHeader =
    hasTitle ||
    hasDescription ||
    showCloseButton;

  const hasFooter =
    footer != null;

  const classes = classNames(
    'os-dialog',

    `os-dialog--${size}`,

    className,
  );

  const headerClasses = classNames(
    'os-dialog__header',

    headerDivider &&
      'os-dialog__header--divider',

    headerClassName,
  );

  const contentClasses = classNames(
    'os-dialog__content',

    contentClassName,
  );

  const footerClasses = classNames(
    'os-dialog__footer',

    footerDivider &&
      'os-dialog__footer--divider',

    footerClassName,
  );

  if (!portalHost) {
    return null;
  }

  // ----------------------------------------------
  // Portal rendering
  // ----------------------------------------------

  return createPortal(
    <dialog
      {...props}

      ref={mergedRef}

      className={classes}

      style={style}

      data-overlay-id={registration.id}

      aria-modal={
        open ? true : undefined
      }

      aria-label={
        props['aria-label'] ??
        (
          !hasTitle &&
          !props['aria-labelledby']
            ? 'Dialog'
            : undefined
        )
      }

      aria-labelledby={
        props['aria-labelledby'] ??
        (hasTitle ? titleId : undefined)
      }

      aria-describedby={mergeIds(
        props['aria-describedby'],

        hasDescription
          ? descriptionId
          : undefined,
      )}

      onCancel={(event) => {
        // Preserve consumer cancellation.

        onCancel?.(event);

        const prevented =
          event.defaultPrevented;

        // Always prevent the browser from
        // independently changing controlled
        // Dialog state.

        event.preventDefault();

        if (
          prevented ||
          !closeOnEscape ||
          !openRef.current
        ) {
          return;
        }

        const manager =
          registration.getManager();

        if (
          manager &&
          !registration.claimDismissal(
            'escape',
            event.nativeEvent,
          )
        ) {
          return;
        }

        requestClose();
      }}

      onClose={(event) => {
        if (event.target !== event.currentTarget) {
            return;
        }

        const dialog = event.currentTarget;

        if (dialog.open || !openRef.current) {
            return;
        }

        requestClose();

        // If the application rejects the controlled close
        // request, restore the native modal state.
        queueMicrotask(() => {
            if (
            openRef.current &&
            dialog.isConnected &&
            !dialog.open
            ) {
            dialog.showModal();
            }
        });
      }}

      onKeyDown={(event) => {
        onKeyDown?.(event);

        // Holding Escape should not close
        // every modal layer in succession.

        if (
          event.key === 'Escape' &&
          event.repeat
        ) {
          event.preventDefault();
        }
      }}

      onPointerDown={(event) => {
        onPointerDown?.(event);

        backdropPressRef.current = false;

        if (
          event.defaultPrevented ||
          !closeOnBackdrop ||
          event.button !== 0 ||
          !event.isPrimary ||
          !isBackdropInteraction(event)
        ) {
          return;
        }

        const manager =
          registration.getManager();

        if (
          manager &&
          !registration.claimDismissal(
            'outside-pointer',
            event.nativeEvent,
          )
        ) {
          return;
        }

        // Only a backdrop press authorized
        // by the manager may close the
        // Dialog on the subsequent click.

        backdropPressRef.current = true;
      }}

      onPointerCancel={(event) => {
        onPointerCancel?.(event);

        backdropPressRef.current = false;
      }}

      onClick={(event) => {
        onClick?.(event);

        const authorized =
          backdropPressRef.current;

        backdropPressRef.current = false;

        if (
          authorized &&
          closeOnBackdrop &&
          !event.defaultPrevented &&
          isBackdropInteraction(event)
        ) {
          requestClose();
        }
      }}
    >
      <div className="os-dialog__container">
        {hasHeader && (
          <div
            className={headerClasses}
            style={headerStyle}
          >
            <div className="os-dialog__heading">
              {hasTitle && (
                <h2
                  id={titleId}
                  className="os-dialog__title"
                >
                  {title}
                </h2>
              )}

              {hasDescription && (
                <div
                  id={descriptionId}
                  className="os-dialog__description"
                >
                  {description}
                </div>
              )}
            </div>

            {showCloseButton && (
              <IconButton
                aria-label="Close dialog"

                icon={<CloseIcon />}

                size="sm"

                variant="ghost"

                className="os-dialog__close"

                tooltip={false}

                onClick={requestClose}
              />
            )}
          </div>
        )}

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
    </dialog>,

    portalHost,
  );
});

Dialog.displayName = 'Dialog';