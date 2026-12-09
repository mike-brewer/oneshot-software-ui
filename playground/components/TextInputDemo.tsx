import { useState } from 'react';

import { TextInput } from '../../src';
import { DemoSection } from './DemoSection';

export function TextInputDemo() {
  const [value, setValue] = useState('');
  const [alphanumericValue, setAlphanumericValue] = useState('');
  const [invalidCharMessage, setInvalidCharMessage] = useState('');

  return (
    <DemoSection
      title="TextInput"
      description="Single-line text entry, icons, validation and native input types."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <TextInput
            size="sm"
            placeholder="Small"
            aria-label="Small input"
          />

          <TextInput
            size="md"
            placeholder="Medium"
            aria-label="Medium input"
          />

          <TextInput
            size="lg"
            placeholder="Large"
            aria-label="Large input"
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__row">
          <TextInput
            placeholder="Default"
            aria-label="Default input"
          />

          <TextInput
            disabled
            placeholder="Disabled"
            aria-label="Disabled input"
          />

          <TextInput
            invalid
            defaultValue="Invalid value"
            aria-label="Invalid input"
          />

          <TextInput
            readOnly
            defaultValue="Read-only value"
            aria-label="Read-only input"
          />
        </div>
      </section>

      <section>
        <h3>Icons</h3>

        <div className="playground__row">
          <TextInput
            leftIcon={<span>⌕</span>}
            placeholder="Search..."
            aria-label="Search"
          />

          <TextInput
            rightIcon={<span>px</span>}
            placeholder="Width"
            aria-label="Width"
          />

          <TextInput
            leftIcon={<span>$</span>}
            placeholder="Price"
            aria-label="Price"
          />
        </div>
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <TextInput
            fullWidth
            value={value}
            placeholder="Type something..."
            aria-label="Controlled input"
            onChange={(event) =>
              setValue(event.target.value)
            }
          />

          <span className="playground__muted">
            Current value: {value || '(empty)'}
          </span>
        </div>
      </section>

      <section>
        <h3>Native Types</h3>

        <div className="playground__row">
          <TextInput
            type="email"
            placeholder="Email address"
            aria-label="Email address"
          />

          <TextInput
            type="password"
            placeholder="Password"
            aria-label="Password"
          />
        </div>
      </section>

      <section>
        <h3>Character Filtering</h3>

        <div className="playground__column">
          <TextInput
            fullWidth
            value={alphanumericValue}
            placeholder="Only a-zA-Z0-9 allowed"
            aria-label="Alphanumeric only"
            acceptCharacters="a-zA-Z0-9"
            onChange={(event) =>
              setAlphanumericValue(event.target.value)
            }
            onInvalidCharacter={(char) =>
              setInvalidCharMessage(
                `Invalid character: "${char}"`,
              )
            }
          />

          <span className="playground__muted">
            Current value: {alphanumericValue || '(empty)'}
          </span>

          {invalidCharMessage && (
            <span
              className="playground__muted"
              style={{ color: 'var(--os-danger)' }}
            >
              {invalidCharMessage}
            </span>
          )}
        </div>
      </section>

      <section>
        <h3>Text Case Transformation</h3>

        <div className="playground__row">
          <TextInput
            fullWidth
            placeholder="Uppercase (try typing lowercase)"
            aria-label="Uppercase input"
            textCase="uppercase"
          />

          <TextInput
            fullWidth
            placeholder="Lowercase (try typing uppercase)"
            aria-label="Lowercase input"
            textCase="lowercase"
          />
        </div>
      </section>

      <section>
        <h3>Border Width Variants</h3>

        <div className="playground__row">
          <TextInput
            fullWidth
            placeholder="No border"
            aria-label="No border"
            borderWidth="none"
          />

          <TextInput
            fullWidth
            placeholder="Thin border"
            aria-label="Thin border"
            borderWidth="thin"
          />

          <TextInput
            fullWidth
            placeholder="Medium border"
            aria-label="Medium border"
            borderWidth="medium"
          />

          <TextInput
            fullWidth
            placeholder="Thick border"
            aria-label="Thick border"
            borderWidth="thick"
          />
        </div>
      </section>

      <section>
        <h3>Border Radius Variants</h3>

        <div className="playground__row">
          <TextInput
            fullWidth
            placeholder="No radius"
            aria-label="No radius"
            borderRadius="none"
          />

          <TextInput
            fullWidth
            placeholder="Small radius"
            aria-label="Small radius"
            borderRadius="sm"
          />

          <TextInput
            fullWidth
            placeholder="Medium radius"
            aria-label="Medium radius"
            borderRadius="md"
          />

          <TextInput
            fullWidth
            placeholder="Large radius"
            aria-label="Large radius"
            borderRadius="lg"
          />
        </div>
      </section>
    </DemoSection>
  );
}