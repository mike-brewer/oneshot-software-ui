import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
  type KeyboardEvent,
} from 'react';

import { classNames } from '../../utils/classNames';
import { clamp } from '../../utils/clamp';
import { getDecimalPlaces } from '../../utils/getDecimalPlaces';
import { roundToPrecision } from '../../utils/roundToPrecision';
import { composeEventHandlers } from '../../utils/composeEventHandlers';

import { useControllableState } from '../../hooks/useControllableState';
import { useMergedRefs } from '../../hooks/useMergedRefs';
import { usePressRepeat } from '../../hooks/usePressRepeat';

import type { ComponentSize } from '../../types/components';

import { useLatestRef } from '../../hooks/useLatestRef';

import './NumberInput.scss';

export type NumberInputSize = ComponentSize;

export type NumberInputControlsPosition =
  | 'stacked'
  | 'split'
  | 'hidden';

export type NumberInputUpdateMode =
  | 'live'
  | 'commit';

export interface NumberInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    | 'size'
    | 'type'
    | 'value'
    | 'defaultValue'
    | 'min'
    | 'max'
    | 'step'
    | 'prefix'
    | 'onChange'
    | 'role'
  > {
  size?: NumberInputSize;

  value?: number;
  defaultValue?: number;

  min?: number;
  max?: number;
  step?: number;
  precision?: number;

  prefix?: ReactNode;
  suffix?: ReactNode;

  showControls?: boolean;
  controlsPosition?: NumberInputControlsPosition;

  updateMode?: NumberInputUpdateMode;

  repeatOnHold?: boolean;
  repeatDelay?: number;
  repeatInterval?: number;

  shiftMultiplier?: number;
  altMultiplier?: number;

  fullWidth?: boolean;
  invalid?: boolean;

  onValueChange?: (value: number) => void;
  onValueCommit?: (value: number) => void;
}

interface StepModifiers {
  shiftKey?: boolean;
  altKey?: boolean;
}

function parseNumber(value: string): number | null {
  const trimmed = value.trim();

  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(trimmed)) {
    return null;
  }

  const parsed = Number(trimmed);

  return Number.isFinite(parsed) ? parsed : null;
}

function ChevronIcon({
  direction,
}: {
  direction: 'up' | 'down';
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={
          direction === 'up'
            ? 'm4 10 4-4 4 4'
            : 'm4 6 4 4 4-4'
        }
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StepIcon({
  direction,
}: {
  direction: 'up' | 'down';
}) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={
          direction === 'up'
            ? 'M4 8h8M8 4v8'
            : 'M4 8h8'
        }
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const NumberInput = forwardRef<
  HTMLInputElement,
  NumberInputProps
>(function NumberInput(
  {
    size = 'md',

    value,
    defaultValue = 0,

    min,
    max,
    step = 1,
    precision,

    prefix,
    suffix,

    showControls = true,
    controlsPosition = 'stacked',

    updateMode = 'commit',

    repeatOnHold = true,
    repeatDelay = 400,
    repeatInterval = 75,

    shiftMultiplier = 10,
    altMultiplier = 0.1,

    fullWidth = false,
    invalid = false,
    disabled = false,
    readOnly = false,

    onValueChange,
    onValueCommit,

    className,

    onFocus,
    onBlur,
    onKeyDown,

    'aria-invalid': ariaInvalid,

    ...props
  },
  forwardedRef,
) {
  const inputRef = useRef<HTMLInputElement>(null);

  const mergedRef = useMergedRefs(
    inputRef,
    forwardedRef,
  );

  const safeStep =
    Number.isFinite(step) && step > 0
      ? step
      : 1;

  const safeShiftMultiplier =
    Number.isFinite(shiftMultiplier) &&
    shiftMultiplier > 0
      ? shiftMultiplier
      : 10;

  const safeAltMultiplier =
    Number.isFinite(altMultiplier) &&
    altMultiplier > 0
      ? altMultiplier
      : 0.1;

  const lowerBound =
    min !== undefined && Number.isFinite(min)
      ? min
      : -Infinity;

  const upperBound =
    max !== undefined && Number.isFinite(max)
      ? Math.max(lowerBound, max)
      : Infinity;

  const stepPrecision = getDecimalPlaces(safeStep);

  const inferredPrecision = Math.max(
    stepPrecision,

    stepPrecision +
        getDecimalPlaces(safeShiftMultiplier),

    stepPrecision +
        getDecimalPlaces(safeAltMultiplier),

    stepPrecision +
        getDecimalPlaces(safeShiftMultiplier) +
        getDecimalPlaces(safeAltMultiplier),

    Number.isFinite(lowerBound)
        ? getDecimalPlaces(lowerBound)
        : 0,

    Number.isFinite(upperBound)
        ? getDecimalPlaces(upperBound)
        : 0,
  );

  const resolvedPrecision = clamp(
    precision !== undefined && Number.isFinite(precision)
      ? Math.floor(precision)
      : inferredPrecision,
    0,
    15,
  );

  function normalize(nextValue: number): number {
    const finiteValue = Number.isFinite(nextValue)
      ? nextValue
      : 0;

    return clamp(
      roundToPrecision(
        clamp(finiteValue, lowerBound, upperBound),
        resolvedPrecision,
      ),
      lowerBound,
      upperBound,
    );
  }

  const [committedValue, setCommittedValue] =
    useControllableState<number>({
      value:
        value !== undefined
          ? normalize(value)
          : undefined,
      defaultValue: normalize(defaultValue),
      onChange: onValueChange,
    });

  const currentValue = normalize(committedValue);

  const currentValueRef = useRef(currentValue);

  const [draft, setDraft] = useState(
    String(currentValue),
  );

  const [editing, setEditing] = useState(false);

  const draftRef = useRef(draft);
  const dirtyRef = useRef(false);
  const editStartValueRef = useRef(currentValue);

  const blocked = disabled || readOnly;

  const resolvedControls =
    showControls ? controlsPosition : 'hidden';

  const isInvalid =
    invalid ||
    ariaInvalid === true ||
    ariaInvalid === 'true' ||
    ariaInvalid === 'grammar' ||
    ariaInvalid === 'spelling';

  useEffect(() => {
    currentValueRef.current = currentValue;

    if (!editing || !dirtyRef.current) {
      const text = String(currentValue);

      draftRef.current = text;
      setDraft(text);
    }
  }, [currentValue, editing]);

  function updateDraft(text: string) {
    draftRef.current = text;
    setDraft(text);
  }

  function applyValue(
    nextValue: number,
    notifyCommit = false,
  ) {
    const normalized = normalize(nextValue);

    currentValueRef.current = normalized;

    setCommittedValue(normalized);
    updateDraft(String(normalized));

    if (notifyCommit) {
      onValueCommit?.(normalized);
    }

    return normalized;
  }

  function commitDraft() {
    if (!dirtyRef.current) {
        return currentValueRef.current;
    }

    dirtyRef.current = false;

    const parsed = parseNumber(draftRef.current);

    if (parsed === null) {
        updateDraft(String(currentValueRef.current));
        return currentValueRef.current;
    }

    return applyValue(parsed, true);
  }

  function cancelDraft() {
    if (!dirtyRef.current) {
        return;
    }

    dirtyRef.current = false;

    if (updateMode === 'live') {
        applyValue(editStartValueRef.current);
    } else {
        updateDraft(String(currentValueRef.current));
    }
  }

  const commitDraftRef = useLatestRef(commitDraft);

  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;

    if (!input || !form) {
        return;
    }

    const handleSubmit = () => {
        if (inputRef.current !== input || input.disabled) {
        return;
        }

        const normalized = commitDraftRef.current();

        input.value = String(normalized);
    };

    form.addEventListener('submit', handleSubmit, true);

    return () => {
        form.removeEventListener('submit', handleSubmit, true);
    };
  }, [props.form, commitDraftRef]);


  

  function getModifiedStep(
    modifiers: StepModifiers,
  ): number {
    let result = safeStep;

    if (modifiers.shiftKey) {
      result *= safeShiftMultiplier;
    }

    if (modifiers.altKey) {
      result *= safeAltMultiplier;
    }

    return result;
  }

  function stepValue(
    direction: 1 | -1,
    modifiers: StepModifiers = {},
  ) {
    if (blocked) {
      return;
    }

    const parsed = parseNumber(draftRef.current);

    const base =
      dirtyRef.current && parsed !== null
        ? normalize(parsed)
        : currentValueRef.current;

    const nextValue = normalize(
      base + direction * getModifiedStep(modifiers),
    );

    dirtyRef.current = false;

    if (nextValue === currentValueRef.current) {
        updateDraft(String(nextValue));
        return;
    }

    applyValue(nextValue, true);

    editStartValueRef.current = nextValue;
  }

  const parsedDraft = parseNumber(draft);

  const stepBase =
    editing && dirtyRef.current && parsedDraft !== null
      ? normalize(parsedDraft)
      : currentValue;

  const incrementDisabled =
    blocked || stepBase >= upperBound;

  const decrementDisabled =
    blocked || stepBase <= lowerBound;

  const increment = usePressRepeat({
    onPress: (modifiers) => {
      stepValue(1, modifiers);
    },
    disabled: incrementDisabled,
    repeatOnHold,
    repeatDelay,
    repeatInterval,
    preventFocus: true,
  });

  const decrement = usePressRepeat({
    onPress: (modifiers) => {
      stepValue(-1, modifiers);
    },
    disabled: decrementDisabled,
    repeatOnHold,
    repeatDelay,
    repeatInterval,
    preventFocus: true,
  });

  function handleKeyDown(
    event: KeyboardEvent<HTMLInputElement>,
  ) {
    if (
      blocked ||
      event.nativeEvent.isComposing
    ) {
      return;
    }

    switch (event.key) {
      case 'ArrowUp':
        event.preventDefault();
        stepValue(1, event);
        break;

      case 'ArrowDown':
        event.preventDefault();
        stepValue(-1, event);
        break;

      case 'Enter':
        commitDraft();
        editStartValueRef.current =
          currentValueRef.current;
        break;

      case 'Escape':
        if (dirtyRef.current) {
          event.preventDefault();
          cancelDraft();
        }
        break;
    }
  }

  // Native form reset support.
  useEffect(() => {
    const input = inputRef.current;
    const form = input?.form;

    if (!input || !form) {
      return;
    }

    function handleReset(event: Event) {
      queueMicrotask(() => {
        if (
          event.defaultPrevented ||
          inputRef.current !== input
        ) {
          return;
        }

        dirtyRef.current = false;

        increment.cancel();
        decrement.cancel();

        const resetValue =
          value !== undefined
            ? normalize(value)
            : normalize(defaultValue);

        applyValue(resetValue);

        editStartValueRef.current = resetValue;
      });
    }

    form.addEventListener('reset', handleReset);

    return () => {
      form.removeEventListener('reset', handleReset);
    };
  }, [
    props.form,
    value,
    defaultValue,
    lowerBound,
    upperBound,
    resolvedPrecision,
    setCommittedValue,
    increment.cancel,
    decrement.cancel,
  ]);

  function renderStepButton(
    direction: 'up' | 'down',
  ) {
    const isIncrement = direction === 'up';

    const control = isIncrement
      ? increment
      : decrement;

    return (
      <button
        {...control.handlers}
        type="button"
        tabIndex={-1}
        disabled={
          isIncrement
            ? incrementDisabled
            : decrementDisabled
        }
        aria-label={
          isIncrement
            ? 'Increase value'
            : 'Decrease value'
        }
        className={classNames(
          'os-number-input__control',
          `os-number-input__control--${direction}`,
          control.isPressed() &&
            'os-number-input__control--pressed',
        )}
      >
        {resolvedControls === 'split' ? (
          <StepIcon direction={direction} />
        ) : (
          <ChevronIcon direction={direction} />
        )}
      </button>
    );
  }

  return (
    <div
      className={classNames(
        'os-number-input',
        `os-number-input--${size}`,
        `os-number-input--controls-${resolvedControls}`,
        fullWidth && 'os-number-input--full-width',
        isInvalid && 'os-number-input--invalid',
        disabled && 'os-number-input--disabled',
        readOnly && 'os-number-input--readonly',
        className,
      )}
    >
      {resolvedControls === 'split' &&
        renderStepButton('down')}

      <div className="os-number-input__field">
        {prefix != null && (
          <span className="os-number-input__prefix">
            {prefix}
          </span>
        )}

        <input
          {...props}
          ref={mergedRef}
          type="text"
          role="spinbutton"
          inputMode="decimal"
          className="os-number-input__input"
          value={draft}
          disabled={disabled}
          readOnly={readOnly}
          aria-valuemin={
            Number.isFinite(lowerBound)
              ? lowerBound
              : undefined
          }
          aria-valuemax={
            Number.isFinite(upperBound)
              ? upperBound
              : undefined
          }
          aria-valuenow={currentValue}
          aria-invalid={isInvalid || undefined}
          onFocus={composeEventHandlers(
            onFocus,
            () => {
              setEditing(true);
              dirtyRef.current = false;
              editStartValueRef.current =
                currentValueRef.current;
            },
          )}
          onBlur={(event) => {
            commitDraft();
            setEditing(false);
            onBlur?.(event);
          }}
          onChange={(event) => {
            const text = event.currentTarget.value;

            dirtyRef.current = true;
            updateDraft(text);

            if (updateMode === 'live') {
              const parsed = parseNumber(text);

              if (parsed !== null) {
                const normalized = normalize(parsed);

                currentValueRef.current = normalized;
                setCommittedValue(normalized);
              }
            }
          }}
          onKeyDown={composeEventHandlers(
            onKeyDown,
            handleKeyDown,
          )}
        />

        {suffix != null && (
          <span className="os-number-input__suffix">
            {suffix}
          </span>
        )}
      </div>

      {resolvedControls === 'stacked' && (
        <div className="os-number-input__controls">
          {renderStepButton('up')}
          {renderStepButton('down')}
        </div>
      )}

      {resolvedControls === 'split' &&
        renderStepButton('up')}
    </div>
  );
});

NumberInput.displayName = 'NumberInput';