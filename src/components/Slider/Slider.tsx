import {
  forwardRef,
  useId,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

import './Slider.scss';

export type SliderSize = 'sm' | 'md' | 'lg';
export type SliderVariant = 'default' | 'centered';

export interface SliderProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    | 'size'
    | 'type'
    | 'min'
    | 'max'
    | 'step'
    | 'value'
    | 'defaultValue'
  > {
  size?: SliderSize;
  variant?: SliderVariant;

  min?: number;
  max?: number;
  step?: number | 'any';

  value?: number;
  defaultValue?: number;

  fullWidth?: boolean;

  label?: ReactNode;

  showValue?: boolean;
  showRange?: boolean;

  formatValue?: (value: number) => string;

  onValueChange?: (value: number) => void;
}

function normalizeValue(
  value: number,
  min: number,
  max: number,
  step: number | 'any',
): number {
  if (max <= min) {
    return min;
  }

  const safeValue = Number.isFinite(value)
    ? value
    : min + (max - min) / 2;

  const clamped = Math.min(
    max,
    Math.max(min, safeValue),
  );

  if (
    step === 'any' ||
    !Number.isFinite(step) ||
    step <= 0
  ) {
    return clamped;
  }

  const maxSteps = Math.floor(
    (max - min) / step + 1e-10,
  );

  const steps = Math.min(
    maxSteps,
    Math.max(
      0,
      Math.round((clamped - min) / step),
    ),
  );

  const stepped = Number(
    (min + steps * step).toPrecision(15),
  );

  return Math.min(
    max,
    Math.max(min, stepped),
  );
}

export const Slider = forwardRef<
  HTMLInputElement,
  SliderProps
>(
  (
    {
      size = 'md',
      variant = 'default',

      min = 0,
      max = 100,
      step = 1,

      value,
      defaultValue,

      disabled = false,
      fullWidth = false,

      label,
      showValue = false,
      showRange = false,

      formatValue = String,

      className,
      style,
      id,

      onChange,
      onValueChange,

      'aria-valuetext': ariaValueText,

      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const [internalValue, setInternalValue] =
      useState(
        normalizeValue(
          defaultValue ?? min + (max - min) / 2,
          min,
          max,
          step,
        ),
      );

    const isControlled = value !== undefined;

    const currentValue = normalizeValue(
      isControlled ? value : internalValue,
      min,
      max,
      step,
    );

    // For centered variant, calculate progress from center
    // For default variant, calculate progress from min
    let progress: number;
    let fillStart: number = 0;
    let fillEnd: number = 0;

    if (variant === 'centered') {
      const center = (min + max) / 2;
      const range = (max - min) / 2;
      const offset = currentValue - center;
      progress = 50 + (offset / range) * 50;
      
      // Calculate fill range from center to thumb
      fillStart = Math.min(50, progress);
      fillEnd = Math.max(50, progress);
    } else {
      progress =
        max > min
          ? ((currentValue - min) / (max - min)) * 100
          : 0;
      fillStart = 0;
      fillEnd = progress;
    }

    const classes = [
      'os-slider',
      `os-slider--${size}`,
      `os-slider--${variant}`,
      disabled && 'os-slider--disabled',
      fullWidth && 'os-slider--full-width',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const sliderStyle = {
      ...style,
      '--os-slider-progress': `${progress}%`,
      '--os-slider-fill-start': `${fillStart}%`,
      '--os-slider-fill-end': `${fillEnd}%`,
    } as CSSProperties;

    return (
      <div
        className={classes}
        style={sliderStyle}
      >
        {label != null && (
          <div className="os-slider__header">
            <label
              htmlFor={inputId}
              className="os-slider__label"
            >
              {label}
            </label>
          </div>
        )}

        <div className="os-slider__wrapper">
          <input
            {...props}
            ref={ref}
            id={inputId}
            type="range"
            className="os-slider__input"
            min={min}
            max={max}
            step={step}
            value={currentValue}
            disabled={disabled}
            aria-valuetext={
              ariaValueText ??
              formatValue(currentValue)
            }
            onChange={(event) => {
              const nextValue =
                event.currentTarget.valueAsNumber;

              if (!isControlled) {
                setInternalValue(nextValue);
              }

              onChange?.(event);
              onValueChange?.(nextValue);
            }}
          />

          {showValue && (
            <span className="os-slider__value">
              {formatValue(currentValue)}
            </span>
          )}
        </div>

        {showRange && (
          <div
            className="os-slider__range"
            aria-hidden="true"
          >
            <span>{formatValue(min)}</span>
            <span>{formatValue(max)}</span>
          </div>
        )}
      </div>
    );
  },
);

Slider.displayName = 'Slider';