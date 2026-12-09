import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type HTMLAttributes,
} from 'react';

import { Button } from '../Button';
import { IconButton } from '../IconButton';

import type {
  ToastData,
  ToastVariant,
} from './ToastContext';

import './Toast.scss';

export interface ToastProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'title' | 'children'
  > {
  toast: ToastData;

  onDismiss: (
    id: string,
  ) => void;

  pauseOnHover?: boolean;

  pauseOnFocus?: boolean;

  /**
   * Changes when the notification host
   * moves to another portal root.
   */
  portalRevision?: number;
}

function ToastIcon({
  variant,
}: {
  variant: ToastVariant;
}) {
  const paths: Record<
    ToastVariant,
    ReactNode
  > = {
    default: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),

    success: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),

    error: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m9 9 6 6M15 9l-6 6" />
      </>
    ),

    warning: (
      <>
        <path d="M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),

    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v5M12 8h.01" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[variant]}
    </svg>
  );
}

export const Toast = forwardRef<
  HTMLDivElement,
  ToastProps
>(
  (
    {
        toast,
        onDismiss,

        portalRevision = 0,

        pauseOnHover = true,
        pauseOnFocus = true,

        hidden = false,

        className,

        onMouseEnter,
        onMouseLeave,
        onFocus,
        onBlur,

        ...props
        },
    ref,
  ) => {
    const [hovered, setHovered] =
      useState(false);

    const [focused, setFocused] =
      useState(false);

    const remainingRef = useRef(
      toast.duration,
    );

    const onDismissRef = useRef(onDismiss);

    useEffect(() => {
      onDismissRef.current = onDismiss;
    }, [onDismiss]);

    const paused =
      (pauseOnHover && hovered) ||
      (pauseOnFocus && focused);

    // Start or resume the countdown.

    const lifetimeRef = useRef({
        id: toast.id,
        duration: toast.duration,
    });

    useEffect(() => {
      if (
        lifetimeRef.current.id !== toast.id ||
        lifetimeRef.current.duration !== toast.duration
      ) {
        lifetimeRef.current = {
            id: toast.id,
            duration: toast.duration,
        };

        remainingRef.current = toast.duration;
      }

      if (toast.duration <= 0 || paused) {
        return;
      }

      const startedAt = performance.now();
      

      const timer = setTimeout(() => {
        remainingRef.current = 0;

        onDismissRef.current(toast.id);
      }, Math.max(0, remainingRef.current));

      return () => {
        clearTimeout(timer);

        const elapsed =
          performance.now() - startedAt;

        remainingRef.current = Math.max(
          0,
          remainingRef.current - elapsed,
        );
      };
    }, [
      toast.id,
      toast.duration,
      paused,
    ]);

    useEffect(() => {
        // A hidden notification cannot be
        // considered actively hovered or focused.

        if (hidden) {
            setHovered(false);
            setFocused(false);
        }
    }, [hidden]);

    useEffect(() => {
        // Moving a DOM subtree between portal
        // destinations can invalidate browser
        // hover and focus without dispatching
        // the usual leave or blur events.

        setHovered(false);
        setFocused(false);
    }, [portalRevision]);

    const classes = [
      'os-toast',
      `os-toast--${toast.variant}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const urgent =
      toast.variant === 'error' ||
      toast.variant === 'warning';

    return (
      <div
        {...props}
        ref={ref}
        hidden={hidden}
        className={classes}
        onMouseEnter={(event) => {
          setHovered(true);
          onMouseEnter?.(event);
        }}
        onMouseLeave={(event) => {
          setHovered(false);
          onMouseLeave?.(event);
        }}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          if (
            !event.currentTarget.contains(
              event.relatedTarget,
            )
          ) {
            setFocused(false);
          }

          onBlur?.(event);
        }}
      >
        <div
          className="os-toast__indicator"
          aria-hidden="true"
        />

        <div
          className="os-toast__icon"
          aria-hidden="true"
        >
          {toast.icon === undefined ? (
            <ToastIcon variant={toast.variant} />
          ) : (
            toast.icon
          )}
        </div>

        <div className="os-toast__body">
          <div
            className="os-toast__message"
            role={urgent ? 'alert' : 'status'}
            aria-atomic="true"
          >
            <div className="os-toast__title">
              {toast.title}
            </div>

            {toast.description != null && (
              <div className="os-toast__description">
                {toast.description}
              </div>
            )}
          </div>

          {toast.action && (
            <div className="os-toast__actions">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  toast.action?.onClick();

                  if (
                    toast.action?.closeOnClick !==
                    false
                  ) {
                    onDismiss(toast.id);
                  }
                }}
              >
                {toast.action.label}
              </Button>
            </div>
          )}
        </div>

        {toast.dismissible && (
          <IconButton
            size="sm"
            variant="ghost"
            className="os-toast__close"
            aria-label="Dismiss notification"
            onClick={() => onDismiss(toast.id)}
            icon={
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            }
          />
        )}
      </div>
    );
  },
);

Toast.displayName = 'Toast';