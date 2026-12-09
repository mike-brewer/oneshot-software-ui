import {
  forwardRef,
  type TextareaHTMLAttributes,
} from 'react';

import './TextArea.scss';

export type TextAreaSize = 'sm' | 'md' | 'lg';

export type TextAreaResize =
  | 'none'
  | 'vertical'
  | 'horizontal'
  | 'both';

export interface TextAreaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: TextAreaSize;
  invalid?: boolean;
  fullWidth?: boolean;
  resize?: TextAreaResize;
}

export const TextArea = forwardRef<
  HTMLTextAreaElement,
  TextAreaProps
>(
  (
    {
      size = 'md',
      invalid = false,
      fullWidth = false,
      resize = 'vertical',
      disabled = false,
      rows = 4,
      className,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const classes = [
      'os-text-area',
      `os-text-area--${size}`,
      `os-text-area--resize-${resize}`,
      invalid && 'os-text-area--invalid',
      fullWidth && 'os-text-area--full-width',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <textarea
        {...props}
        ref={ref}
        rows={rows}
        disabled={disabled}
        className={classes}
        aria-invalid={invalid ? true : ariaInvalid}
      />
    );
  },
);

TextArea.displayName = 'TextArea';