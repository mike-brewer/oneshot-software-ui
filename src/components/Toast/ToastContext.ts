import {
  createContext,
  type ReactNode,
} from 'react';

export type ToastVariant =
  | 'default'
  | 'success'
  | 'error'
  | 'warning'
  | 'info';

export type ToastPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export interface ToastAction {
  label: string;

  onClick: () => void;

  closeOnClick?: boolean;
}

export interface ToastOptions {
  title: ReactNode;

  description?: ReactNode;

  variant?: ToastVariant;

  duration?: number;

  dismissible?: boolean;

  icon?: ReactNode;

  action?: ToastAction;
}

export interface ToastData
  extends ToastOptions {
  id: string;

  variant: ToastVariant;
  duration: number;
  dismissible: boolean;
}

export type ToastShortcutOptions =
  Omit<ToastOptions, 'title' | 'variant'>;

export interface ToastContextValue {
  show: (options: ToastOptions) => string;

  success: (
    title: ReactNode,
    options?: ToastShortcutOptions,
  ) => string;

  error: (
    title: ReactNode,
    options?: ToastShortcutOptions,
  ) => string;

  warning: (
    title: ReactNode,
    options?: ToastShortcutOptions,
  ) => string;

  info: (
    title: ReactNode,
    options?: ToastShortcutOptions,
  ) => string;

  dismiss: (id: string) => void;

  dismissAll: () => void;

  update: (
    id: string,
    options: Partial<ToastOptions>,
  ) => void;
}

export const ToastContext =
  createContext<ToastContextValue | null>(null);