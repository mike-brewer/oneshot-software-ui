import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';

import {
  createPortal,
} from 'react-dom';

import {
  Toast,
} from './Toast';

import {
  ToastContext,

  type ToastContextValue,

  type ToastData,

  type ToastOptions,

  type ToastPosition,

  type ToastShortcutOptions,
} from './ToastContext';

import {
  classNames,
} from '../../utils/classNames';

import {
  useToastPortal,
} from '../../hooks/useToastPortal';

import './Toast.scss';

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface ToastProviderProps {
  children: ReactNode;

  position?: ToastPosition;

  maxVisible?: number;

  defaultDuration?: number;

  pauseOnHover?: boolean;

  pauseOnFocus?: boolean;

  width?: number | string;

  className?: string;

  style?: CSSProperties;

  portalContainer?: HTMLElement | null;
}

// --------------------------------------------------
// Helpers
// --------------------------------------------------

function normalizeDuration(
  duration: number | undefined,

  fallback: number,
): number {
  if (
    duration === undefined ||
    !Number.isFinite(duration)
  ) {
    return fallback;
  }

  return Math.min(
    2147483647,

    Math.max(0, duration),
  );
}

function normalizeVisibleLimit(
  value: number,
): number {
  return Number.isFinite(value)
    ? Math.max(
        1,
        Math.floor(value),
      )
    : 4;
}

// --------------------------------------------------
// Provider
// --------------------------------------------------

export function ToastProvider({
  children,

  position = 'bottom-right',

  maxVisible = 4,

  defaultDuration = 5000,

  pauseOnHover = true,

  pauseOnFocus = true,

  width = 360,

  className,

  style,

  portalContainer,
}: ToastProviderProps) {
  const providerId = useId();

  const nextIdRef =
    useRef(0);

  // ----------------------------------------------
  // Notification state
  // ----------------------------------------------

  const [toasts, setToasts] =
    useState<ToastData[]>([]);

  const safeDefaultDuration =
    normalizeDuration(
      defaultDuration,
      5000,
    );

  const visibleLimit =
    normalizeVisibleLimit(
      maxVisible,
    );

  // ----------------------------------------------
  // Stable portal — Part 8C
  // ----------------------------------------------

  const {
    host,
    revision,
  } = useToastPortal({
    portalContainer,
  });

  // ----------------------------------------------
  // Show
  // ----------------------------------------------

  const show = useCallback(
    (options: ToastOptions): string => {
      const id =
        `${providerId}-toast-${nextIdRef.current++}`;

      const toast: ToastData = {
        ...options,

        id,

        variant:
          options.variant ?? 'default',

        duration:
          normalizeDuration(
            options.duration,
            safeDefaultDuration,
          ),

        dismissible:
          options.dismissible ?? true,
      };

      // Important:
      //
      // Retain ALL active notifications.
      // maxVisible must never truncate
      // the notification state.

      setToasts(
        (previous) => [
          ...previous,
          toast,
        ],
      );

      return id;
    },

    [
      providerId,
      safeDefaultDuration,
    ],
  );

  // ----------------------------------------------
  // Dismiss
  // ----------------------------------------------

  const dismiss = useCallback(
    (id: string) => {
      setToasts((previous) =>
        previous.filter(
          (toast) => toast.id !== id,
        ),
      );
    },

    [],
  );

  const dismissAll = useCallback(() => {
    setToasts([]);
  }, []);

  // ----------------------------------------------
  // Update
  // ----------------------------------------------

  const update = useCallback(
    (
      id: string,

      options: Partial<ToastOptions>,
    ) => {
      setToasts((previous) =>
        previous.map((toast) => {
          if (toast.id !== id) {
            return toast;
          }

          return {
            ...toast,

            ...options,

            id: toast.id,

            title:
              options.title ??
              toast.title,

            variant:
              options.variant ??
              toast.variant,

            duration:
              normalizeDuration(
                options.duration,
                toast.duration,
              ),

            dismissible:
              options.dismissible ??
              toast.dismissible,
          };
        }),
      );
    },

    [],
  );

  // ----------------------------------------------
  // Context API
  // ----------------------------------------------

  const contextValue =
    useMemo<ToastContextValue>(
      () => ({
        show,

        dismiss,

        dismissAll,

        update,

        success: (
          title: ReactNode,

          options?: ToastShortcutOptions,
        ) =>
          show({
            ...options,

            title,

            variant: 'success',
          }),

        error: (
          title: ReactNode,

          options?: ToastShortcutOptions,
        ) =>
          show({
            ...options,

            title,

            variant: 'error',
          }),

        warning: (
          title: ReactNode,

          options?: ToastShortcutOptions,
        ) =>
          show({
            ...options,

            title,

            variant: 'warning',
          }),

        info: (
          title: ReactNode,

          options?: ToastShortcutOptions,
        ) =>
          show({
            ...options,

            title,

            variant: 'info',
          }),
      }),

      [
        show,
        dismiss,
        dismissAll,
        update,
      ],
    );

  // ----------------------------------------------
  // Visibility
  // ----------------------------------------------

  const visibleToastIds =
    useMemo(
      () =>
        new Set(
          toasts
            .slice(-visibleLimit)
            .map((toast) => toast.id),
        ),

      [
        toasts,
        visibleLimit,
      ],
    );

  // ----------------------------------------------
  // Viewport styling
  // ----------------------------------------------

  const viewportClasses = classNames(
    'os-toast-viewport',

    `os-toast-viewport--${position}`,

    className,
  );

  const viewportStyle: CSSProperties = {
    width,

    ...style,
  };

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <ToastContext.Provider
      value={contextValue}
    >
      {children}

      {host &&
        createPortal(
          <div
            className={viewportClasses}

            style={viewportStyle}

            role="region"

            aria-label="Notifications"

            data-portal-revision={revision}
          >
            {toasts.map((toast) => (
              <Toast
                key={toast.id}

                toast={toast}

                onDismiss={dismiss}

                pauseOnHover={pauseOnHover}

                pauseOnFocus={pauseOnFocus}

                portalRevision={revision}

                hidden={
                  !visibleToastIds.has(
                    toast.id,
                  )
                }
              />
            ))}
          </div>,

          host,
        )}
    </ToastContext.Provider>
  );
}

ToastProvider.displayName =
  'ToastProvider';