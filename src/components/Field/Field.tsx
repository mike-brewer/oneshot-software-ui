import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useId,
  type CSSProperties,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';

import { classNames } from '../../utils/classNames';

import type {
  ComponentSize,
  Orientation,
} from '../../types/components';

import './Field.scss';

export type FieldSize = ComponentSize;
export type FieldOrientation = Orientation;

export interface FieldControlProps {
  id?: string;
  size?: ComponentSize;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;

  'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  'aria-required'?: boolean | 'true' | 'false';
  'aria-disabled'?: boolean | 'true' | 'false';
}

export interface FieldProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: ReactNode;

  label?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;

  htmlFor?: string;

  required?: boolean;
  optional?: boolean;
  disabled?: boolean;
  invalid?: boolean;

  orientation?: FieldOrientation;
  size?: FieldSize;

  fullWidth?: boolean;
  labelWidth?: number | string;
  hideLabel?: boolean;

  group?: boolean;
  propagateProps?: boolean;

  labelClassName?: string;
  controlClassName?: string;
  descriptionClassName?: string;
  errorClassName?: string;
}

interface ControlCapabilities {
  size?: boolean;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  fullWidth?: boolean;
}

const capabilities: Record<string, ControlCapabilities> = {
  TextInput: {
    size: true,
    disabled: true,
    required: true,
    invalid: true,
    fullWidth: true,
  },
  TextArea: {
    size: true,
    disabled: true,
    required: true,
    invalid: true,
    fullWidth: true,
  },
  NumberInput: {
    size: true,
    disabled: true,
    required: true,
    invalid: true,
    fullWidth: true,
  },
  Select: {
    size: true,
    disabled: true,
    required: true,
    invalid: true,
    fullWidth: true,
  },
  Slider: {
    size: true,
    disabled: true,
    required: true,
    fullWidth: true,
  },
  Checkbox: {
    size: true,
    disabled: true,
    required: true,
  },
  Switch: {
    size: true,
    disabled: true,
    required: true,
  },
  SegmentedControl: {
    size: true,
    disabled: true,
    fullWidth: true,
  },
};

function getComponentName(
  element: ReactElement,
): string | undefined {
  const type = element.type;

  if (typeof type === 'string') {
    return type;
  }

  if (
    typeof type === 'function' ||
    (typeof type === 'object' && type !== null)
  ) {
    const component = type as {
      displayName?: string;
      name?: string;
    };

    return component.displayName ?? component.name;
  }

  return undefined;
}

function getCapabilities(
  element: ReactElement,
): ControlCapabilities | undefined {
  const name = getComponentName(element);

  if (!name) {
    return undefined;
  }

  if (typeof element.type === 'string') {
    if (
      name === 'input' ||
      name === 'textarea' ||
      name === 'select'
    ) {
      return {
        disabled: true,
        required: true,
      };
    }

    if (name === 'button') {
      return { disabled: true };
    }

    return undefined;
  }

  return capabilities[name];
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

export const Field = forwardRef<
  HTMLDivElement,
  FieldProps
>(function Field(
  {
    children,

    label,
    description,
    error,

    htmlFor,

    required,
    optional = false,
    disabled,
    invalid,

    orientation = 'vertical',
    size = 'md',

    fullWidth = true,
    labelWidth = 140,
    hideLabel = false,

    group = false,
    propagateProps = true,

    className,
    labelClassName,
    controlClassName,
    descriptionClassName,
    errorClassName,

    style,

    ...props
  },
  ref,
) {
  const generatedId = useId();

  const labelId = `${generatedId}-label`;
  const descriptionId = `${generatedId}-description`;
  const errorId = `${generatedId}-error`;

  const elements = Children.toArray(children);

  const singleChild =
    elements.length === 1 &&
    isValidElement<FieldControlProps>(elements[0])
      ? elements[0]
      : null;

  const isGroup =
    group ||
    elements.length > 1 ||
    (
        singleChild !== null &&
        getComponentName(singleChild) === 'SegmentedControl'
    );

  const controlId =
    htmlFor ??
    singleChild?.props.id ??
    `${generatedId}-control`;

  const hasLabel = label != null;
  const hasDescription = description != null;

  const hasError =
    error !== undefined &&
    error !== null &&
    error !== false &&
    error !== '';

  const isInvalid =
    Boolean(invalid || hasError);

  const isRequired =
    required ??
    singleChild?.props.required ??
    false;

  const isDisabled =
    disabled === true ||
    singleChild?.props.disabled === true;

  const describedBy = mergeIds(
    hasDescription ? descriptionId : undefined,
    hasError ? errorId : undefined,
  );

  function enhanceControl(
    child: ReactNode,
    index: number,
  ): ReactNode {
    if (!isValidElement<FieldControlProps>(child)) {
      return child;
    }

    const supported = getCapabilities(child);

    // Avoid passing component-specific properties
    // to arbitrary DOM elements or custom components.
    if (!supported) {
      return child;
    }

    const childProps = child.props;

    const nextProps: FieldControlProps = {
      id: isGroup
        ? childProps.id ?? `${controlId}-${index}`
        : controlId,

      'aria-describedby': mergeIds(
        childProps['aria-describedby'],
        describedBy,
      ),

      'aria-invalid':
        isInvalid || childProps.invalid
            ? true
            : childProps['aria-invalid'],
    };

    if (
        hasLabel &&
        getComponentName(child) === 'SegmentedControl'
    ) {
        nextProps['aria-labelledby'] = mergeIds(
            childProps['aria-labelledby'],
            labelId,
        );
    }

    if (propagateProps) {
      if (supported.size) {
        nextProps.size = childProps.size ?? size;
      }

      if (supported.disabled) {
        nextProps.disabled =
          disabled === true ||
          childProps.disabled === true;
      }

      if (supported.required && !isGroup) {
        nextProps.required =
          required ?? childProps.required;
      }

      if (supported.invalid) {
        nextProps.invalid =
          isInvalid || childProps.invalid;
      }

      if (supported.fullWidth) {
        nextProps.fullWidth =
          childProps.fullWidth ?? fullWidth;
      }

      if (isRequired && !supported.required && !isGroup) {
        nextProps['aria-required'] = true;
      }
    }

    return cloneElement(child, nextProps);
  }

  const classes = classNames(
    'os-field',
    `os-field--${orientation}`,
    `os-field--${size}`,
    fullWidth && 'os-field--full-width',
    isDisabled && 'os-field--disabled',
    isInvalid && 'os-field--invalid',
    isRequired && 'os-field--required',
    hideLabel && 'os-field--hide-label',
    isGroup && 'os-field--group',
    className,
  );

  const fieldStyle = {
    '--os-field-label-width':
      typeof labelWidth === 'number'
        ? `${labelWidth}px`
        : labelWidth,
    ...style,
  } as CSSProperties;

  const labelClasses = classNames(
    'os-field__label',
    hideLabel && 'os-field__label--hidden',
    labelClassName,
  );

  const labelContent = (
    <>
      {label}

      {isRequired && (
        <span
          className="os-field__required"
          aria-hidden="true"
        >
          *
        </span>
      )}

      {!isRequired && optional && (
        <span className="os-field__optional">
          (optional)
        </span>
      )}
    </>
  );

  const controlContent =
    elements.map(enhanceControl);

  return (
    <div
      {...props}
      ref={ref}
      className={classes}
      style={fieldStyle}
      
    >
      {hasLabel && (
        isGroup ? (
          <div
            id={labelId}
            className={labelClasses}
          >
            {labelContent}
          </div>
        ) : (
          <label
            id={labelId}
            htmlFor={controlId}
            className={labelClasses}
          >
            {labelContent}
          </label>
        )
      )}

      <div
        className={classNames(
          'os-field__body',
          controlClassName,
        )}
      >
        <div
          className="os-field__control"
          role={isGroup ? 'group' : undefined}
          aria-labelledby={
            isGroup && hasLabel
              ? labelId
              : undefined
          }
          aria-describedby={
            isGroup ? describedBy : undefined
          }
          aria-disabled={
            isGroup && isDisabled
              ? true
              : undefined
          }
        >
          {controlContent}
        </div>

        {hasDescription && (
          <div
            id={descriptionId}
            className={classNames(
              'os-field__description',
              descriptionClassName,
            )}
          >
            {description}
          </div>
        )}

        {hasError && (
          <div
            id={errorId}
            role="alert"
            className={classNames(
              'os-field__error',
              errorClassName,
            )}
          >
            {error}
          </div>
        )}
      </div>
    </div>
  );
});

Field.displayName = 'Field';