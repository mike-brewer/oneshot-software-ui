import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useCallback,
} from 'react';

import './TextInput.scss';

export type TextInputSize = 'sm' | 'md' | 'lg';
export type TextInputCase = 'uppercase' | 'lowercase';
export type TextInputBorderWidth = 'none' | 'thin' | 'medium' | 'thick';
export type TextInputBorderRadius = 'none' | 'sm' | 'md' | 'lg';

export interface TextInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: TextInputSize;
  invalid?: boolean;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  acceptCharacters?: string | RegExp;
  onInvalidCharacter?: (char: string) => void;
  textCase?: TextInputCase;
  borderWidth?: TextInputBorderWidth;
  borderRadius?: TextInputBorderRadius;
}

export const TextInput = forwardRef<
  HTMLInputElement,
  TextInputProps
>(
  (
    {
      size = 'md',
      invalid = false,
      fullWidth = false,
      disabled = false,
      leftIcon,
      rightIcon,
      className,
      type = 'text',
      acceptCharacters,
      onInvalidCharacter,
      textCase,
      borderWidth,
      borderRadius,
      onKeyDown: onKeyDownProp,
      onChange: onChangeProp,
      'aria-invalid': ariaInvalid,
      ...props
    },
    ref,
  ) => {
    const isInvalid =
      invalid ||
      ariaInvalid === true ||
      ariaInvalid === 'true' ||
      ariaInvalid === 'grammar' ||
      ariaInvalid === 'spelling';

    // Create regex pattern from acceptCharacters prop
    const characterPattern = useCallback(() => {
      if (!acceptCharacters) return null;
      if (acceptCharacters instanceof RegExp) {
        return acceptCharacters;
      }
      if (typeof acceptCharacters === 'string') {
        try {
          return new RegExp(`^[${acceptCharacters}]*$`);
        } catch {
          console.warn(
            'Invalid acceptCharacters pattern:',
            acceptCharacters,
          );
          return null;
        }
      }
      return null;
    }, [acceptCharacters]);

    // Validate character
    const isValidCharacter = useCallback(
      (char: string): boolean => {
        const pattern = characterPattern();
        if (!pattern) return true;
        return pattern.test(char);
      },
      [characterPattern],
    );

    // Apply text case transformation
    const transformCase = useCallback(
      (text: string): string => {
        if (!textCase) return text;
        return textCase === 'uppercase'
          ? text.toUpperCase()
          : text.toLowerCase();
      },
      [textCase],
    );

    // Handle onKeyDown to prevent invalid characters
    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (!acceptCharacters) {
          onKeyDownProp?.(event);
          return;
        }

        const char = event.key;
        
        // Allow navigation and editing keys regardless of acceptCharacters
        const isNavigationKey = [
          'Backspace',
          'Delete',
          'ArrowLeft',
          'ArrowRight',
          'ArrowUp',
          'ArrowDown',
          'Home',
          'End',
          'Tab',
          'Enter',
        ].includes(char);

        const isModifierKey = event.ctrlKey || event.metaKey || event.altKey;

        if (isNavigationKey || isModifierKey) {
          onKeyDownProp?.(event);
          return;
        }

        if (!isValidCharacter(char)) {
          event.preventDefault();
          onInvalidCharacter?.(char);
        } else {
          onKeyDownProp?.(event);
        }
      },
      [
        acceptCharacters,
        isValidCharacter,
        onKeyDownProp,
        onInvalidCharacter,
      ],
    );

    // Handle onChange to transform case only
    const handleChange = useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        let newValue = event.target.value;

        // Only transform case - keyDown already prevented invalid input
        newValue = transformCase(newValue);

        // Update the event value for the callback
        if (newValue !== event.target.value) {
          Object.defineProperty(event.target, 'value', {
            writable: true,
            value: newValue,
          });
        }

        onChangeProp?.(event);
      },
      [transformCase, onChangeProp],
    );

    const classes = [
      'os-text-input',
      `os-text-input--${size}`,
      isInvalid && 'os-text-input--invalid',
      disabled && 'os-text-input--disabled',
      fullWidth && 'os-text-input--full-width',
      borderWidth && `os-text-input--border-width-${borderWidth}`,
      borderRadius && `os-text-input--border-radius-${borderRadius}`,
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={classes}>
        {leftIcon && (
          <span className="os-text-input__icon">
            {leftIcon}
          </span>
        )}

        <input
          {...props}
          ref={ref}
          type={type}
          className="os-text-input__control"
          disabled={disabled}
          aria-invalid={invalid ? true : ariaInvalid}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
        />

        {rightIcon && (
          <span className="os-text-input__icon">
            {rightIcon}
          </span>
        )}
      </div>
    );
  },
);

TextInput.displayName = 'TextInput';