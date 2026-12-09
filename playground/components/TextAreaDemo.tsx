import { useState } from 'react';

import { TextArea } from '../../src';
import { DemoSection } from './DemoSection';

export function TextAreaDemo() {
  const [value, setValue] = useState('');

  return (
    <DemoSection
      title="TextArea"
      description="Multiline text entry, validation and configurable resizing."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          <TextArea
            size="sm"
            rows={2}
            fullWidth
            placeholder="Small text area"
            aria-label="Small text area"
          />

          <TextArea
            size="md"
            rows={3}
            fullWidth
            placeholder="Medium text area"
            aria-label="Medium text area"
          />

          <TextArea
            size="lg"
            rows={4}
            fullWidth
            placeholder="Large text area"
            aria-label="Large text area"
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__column">
          <TextArea
            disabled
            fullWidth
            defaultValue="Disabled text area"
            aria-label="Disabled text area"
          />

          <TextArea
            invalid
            fullWidth
            defaultValue="Invalid text area"
            aria-label="Invalid text area"
          />

          <TextArea
            readOnly
            fullWidth
            defaultValue="Read-only text area"
            aria-label="Read-only text area"
          />
        </div>
      </section>

      <section>
        <h3>Resize Options</h3>

        <div className="playground__column">
          <TextArea
            fullWidth
            resize="none"
            placeholder="Resizing disabled"
            aria-label="Non-resizable text area"
          />

          <TextArea
            fullWidth
            resize="vertical"
            placeholder="Resize vertically"
            aria-label="Vertically resizable text area"
          />

          <TextArea
            resize="both"
            placeholder="Resize in both directions"
            aria-label="Resizable text area"
          />
        </div>
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <TextArea
            fullWidth
            value={value}
            rows={5}
            maxLength={500}
            placeholder="Write something..."
            aria-label="Controlled text area"
            onChange={(event) =>
              setValue(event.target.value)
            }
          />

          <span className="playground__muted">
            {value.length} / 500 characters
          </span>
        </div>
      </section>
    </DemoSection>
  );
}