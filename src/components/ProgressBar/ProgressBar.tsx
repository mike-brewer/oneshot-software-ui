import {
  forwardRef,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
} from 'react';

import './ProgressBar.scss';

export type ProgressBarSize =
  | 'sm'
  | 'md'
  | 'lg';

export type ProgressBarVariant =
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'neutral';

export type ProgressBarFormatter = (
  value: number,
  max: number,
  percentage: number,
  min: number,
) => string;

export interface ProgressBarProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    'children' | 'role'
  > {
  value?: number;

  min?: number;
  max?: number;

  size?: ProgressBarSize;
  variant?: ProgressBarVariant;

  indeterminate?: boolean;

  label?: ReactNode;
  description?: ReactNode;

  showValue?: boolean;

  formatValue?: ProgressBarFormatter;

  indeterminateLabel?: string;

  striped?: boolean;
  animated?: boolean;

  fullWidth?: boolean;

  trackStyle?: CSSProperties;
  indicatorStyle?: CSSProperties;

  trackClassName?: string;
  indicatorClassName?: string;
}

const defaultFormatter: ProgressBarFormatter = (
  _value,
  _max,
  percentage,
) => `${Math.round(percentage)}%`;

export const ProgressBar = forwardRef<
  HTMLDivElement,
  ProgressBarProps
>(
  (
    {
      value = 0,

      min = 0,
      max = 100,

      size = 'md',
      variant = 'primary',

      indeterminate = false,

      label,
      description,

      showValue = false,

      formatValue = defaultFormatter,

      indeterminateLabel = 'Processing...',

      striped = false,
      animated = false,

      fullWidth = true,

      trackStyle,
      indicatorStyle,

      trackClassName,
      indicatorClassName,

      className,

      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledBy,
      'aria-describedby': ariaDescribedBy,
      'aria-valuetext': ariaValueText,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();

    const labelId = `${generatedId}-label`;

    const descriptionId =
      `${generatedId}-description`;

    const safeMin =
      Number.isFinite(min)
        ? min
        : 0;

    const safeMax =
      Number.isFinite(max) && max > safeMin
        ? max
        : safeMin + 100;

    const safeValue =
      Number.isFinite(value)
        ? value
        : safeMin;

    const currentValue = Math.min(
      safeMax,
      Math.max(safeMin, safeValue),
    );

    const percentage =
      (
        (currentValue - safeMin) /
        (safeMax - safeMin)
      ) * 100;

    const formattedValue = indeterminate
      ? indeterminateLabel
      : formatValue(
          currentValue,
          safeMax,
          percentage,
          safeMin,
        );

    const hasHeader =
      label != null || showValue;

    const classes = [
      'os-progress-bar',
      `os-progress-bar--${size}`,
      `os-progress-bar--${variant}`,

      fullWidth &&
        'os-progress-bar--full-width',

      indeterminate &&
        'os-progress-bar--indeterminate',

      striped &&
        'os-progress-bar--striped',

      animated &&
        'os-progress-bar--animated',

      className,
    ]
      .filter(Boolean)
      .join(' ');

    const trackClasses = [
      'os-progress-bar__track',
      trackClassName,
    ]
      .filter(Boolean)
      .join(' ');

    const indicatorClasses = [
      'os-progress-bar__indicator',
      indicatorClassName,
    ]
      .filter(Boolean)
      .join(' ');

    const describedBy = [
      ariaDescribedBy,

      description != null &&
        descriptionId,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div
        {...props}
        ref={ref}
        className={classes}
      >
        {hasHeader && (
          <div className="os-progress-bar__header">
            {label != null && (
              <span
                id={labelId}
                className="os-progress-bar__label"
              >
                {label}
              </span>
            )}

            {showValue && (
              <span
                className="os-progress-bar__value"
                aria-hidden="true"
              >
                {formattedValue}
              </span>
            )}
          </div>
        )}

        <div
          className={trackClasses}
          style={trackStyle}
          role="progressbar"
          aria-label={
            ariaLabel ??
            (
              label == null &&
              !ariaLabelledBy
                ? 'Progress'
                : undefined
            )
          }
          aria-labelledby={
            ariaLabelledBy ??
            (label != null
              ? labelId
              : undefined)
          }
          aria-describedby={
            describedBy || undefined
          }
          aria-valuemin={safeMin}
          aria-valuemax={safeMax}
          aria-valuenow={
            indeterminate
              ? undefined
              : currentValue
          }
          aria-valuetext={
            ariaValueText ?? formattedValue
          }
        >
          <div
            className={indicatorClasses}
            aria-hidden="true"
            style={{
              ...indicatorStyle,

              width: indeterminate
                ? undefined
                : `${percentage}%`,
            }}
          />
        </div>

        {description != null && (
          <div
            id={descriptionId}
            className="os-progress-bar__description"
          >
            {description}
          </div>
        )}
      </div>
    );
  },
);

ProgressBar.displayName = 'ProgressBar';