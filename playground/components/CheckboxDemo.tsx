import { useState } from 'react';

import { Checkbox } from '../../src';
import { DemoSection } from './DemoSection';

const files = [
  { id: '1', name: 'Image 01.png' },
  { id: '2', name: 'Image 02.png' },
  { id: '3', name: 'Image 03.png' },
  { id: '4', name: 'Image 04.png' },
];

export function CheckboxDemo() {
  const [checked, setChecked] = useState(true);

  const [selected, setSelected] = useState<
    string[]
  >(['1', '3']);

  const allSelected =
    selected.length === files.length;

  const someSelected =
    selected.length > 0 && !allSelected;

  function toggleFile(
    id: string,
    nextChecked: boolean,
  ) {
    setSelected((previous) =>
      nextChecked
        ? [...new Set([...previous, id])]
        : previous.filter(
            (selectedId) => selectedId !== id,
          ),
    );
  }

  function toggleAll() {
    setSelected(
      allSelected
        ? []
        : files.map((file) => file.id),
    );
  }

  return (
    <DemoSection
      title="Checkbox"
      description="Boolean selections, labels and indeterminate states."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <Checkbox
            size="sm"
            label="Small"
            defaultChecked
          />

          <Checkbox
            size="md"
            label="Medium"
            defaultChecked
          />

          <Checkbox
            size="lg"
            label="Large"
            defaultChecked
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__column">
          <Checkbox label="Unchecked" />

          <Checkbox
            label="Checked"
            defaultChecked
          />

          <Checkbox
            label="Indeterminate"
            indeterminate
          />

          <Checkbox
            label="Disabled"
            disabled
          />

          <Checkbox
            label="Disabled checked"
            defaultChecked
            disabled
          />

          <Checkbox
            label="Invalid"
            invalid
          />
        </div>
      </section>

      <section>
        <h3>Label Position</h3>

        <div className="playground__row">
          <Checkbox
            label="Left label"
            labelPosition="left"
            defaultChecked
          />

          <Checkbox
            label="Right label"
            labelPosition="right"
            defaultChecked
          />

          <Checkbox
            aria-label="Checkbox without label"
          />
        </div>
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <Checkbox
            checked={checked}
            onCheckedChange={setChecked}
            label="Include metadata"
          />

          <span className="playground__muted">
            Current value: {String(checked)}
          </span>
        </div>
      </section>

      <section>
        <h3>Select All</h3>

        <Checkbox
          label="Select all files"
          checked={allSelected}
          indeterminate={someSelected}
          onCheckedChange={toggleAll}
        />

        <div
          className="playground__column"
          style={{ paddingLeft: 26 }}
        >
          {files.map((file) => (
            <Checkbox
              key={file.id}
              label={file.name}
              checked={selected.includes(file.id)}
              onCheckedChange={(nextChecked) =>
                toggleFile(file.id, nextChecked)
              }
            />
          ))}
        </div>

        <span className="playground__muted">
          {selected.length} of {files.length}
          {' files selected'}
        </span>
      </section>
    </DemoSection>
  );
}