import { useState } from 'react';

import {
  Button,
  Checkbox,
  Field,
  NumberInput,
  Panel,
  SegmentedControl,
  Select,
  Slider,
  Switch,
  TextArea,
  TextInput,
} from '../../src';

import type {
  FieldOrientation,
  FieldSize,
} from '../../src';

import { DemoSection } from './DemoSection';

const formatOptions = [
  { value: 'png', label: 'PNG' },
  { value: 'jpeg', label: 'JPEG' },
  { value: 'svg', label: 'SVG' },
];

const sizeOptions = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

const orientationOptions = [
  { value: 'vertical', label: 'Vertical' },
  { value: 'horizontal', label: 'Horizontal' },
];

export function FieldDemo() {
  const [projectName, setProjectName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [size, setSize] = useState<FieldSize>('md');

  const [orientation, setOrientation] =
    useState<FieldOrientation>('vertical');

  const [disabled, setDisabled] = useState(false);
  const [required, setRequired] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const [fullWidth, setFullWidth] = useState(true);
  const [hideLabel, setHideLabel] = useState(false);
  const [propagateProps, setPropagateProps] = useState(true);

  const [labelWidth, setLabelWidth] = useState(140);

  return (
    <DemoSection
      title="Field"
      description="Labels, validation, grouped controls and automatic property propagation."
    >
      <section>
        <h3>Basic Fields</h3>

        <Field
          label="Project name"
          description="Enter a name for your project."
          required
        >
          <TextInput placeholder="My project" />
        </Field>

        <Field label="Description" optional>
          <TextArea
            placeholder="Describe your project..."
            rows={3}
          />
        </Field>

        <Field label="Export format">
          <Select options={formatOptions} />
        </Field>

        <Field label="Output quality">
          <NumberInput
            defaultValue={100}
            min={0}
            max={100}
            suffix="%"
          />
        </Field>
      </section>

      <section>
        <h3>Automatic Size Propagation</h3>

        {(['sm', 'md', 'lg'] as FieldSize[]).map(
          (fieldSize) => (
            <Field
              key={fieldSize}
              label={`Size: ${fieldSize}`}
              size={fieldSize}
            >
              <TextInput placeholder="Inherited size" />
            </Field>
          ),
        )}

        <Field label="Explicit child size" size="lg">
          <TextInput
            size="sm"
            placeholder="Child size overrides Field"
          />
        </Field>
      </section>

      <section>
        <h3>Horizontal Fields</h3>

        <Panel variant="outline">
          <div className="playground__column">
            <Field
              label="Project name"
              orientation="horizontal"
            >
              <TextInput placeholder="Project name" />
            </Field>

            <Field
              label="Format"
              orientation="horizontal"
            >
              <Select options={formatOptions} />
            </Field>

            <Field
              label="Quality"
              orientation="horizontal"
              description="Output image quality."
            >
              <Slider
                defaultValue={75}
                min={0}
                max={100}
                showValue
              />
            </Field>

            <Field
              label="Auto-save"
              orientation="horizontal"
            >
              <Switch defaultChecked />
            </Field>
          </div>
        </Panel>
      </section>

      <section>
        <h3>Disabled and Invalid States</h3>

        <Field label="Disabled input" disabled>
          <TextInput defaultValue="Unavailable" />
        </Field>

        <Field label="Disabled Select" disabled>
          <Select options={formatOptions} />
        </Field>

        <Field label="Disabled NumberInput" disabled>
          <NumberInput defaultValue={50} />
        </Field>

        <Field
          label="Invalid project name"
          error="A project name is required."
          required
        >
          <TextInput placeholder="Project name" />
        </Field>

        <Field
          label="Invalid selection"
          error="Choose an available format."
        >
          <Select
            options={formatOptions}
            placeholder="Choose a format"
          />
        </Field>
      </section>

      <section>
        <h3>Grouped Controls</h3>

        <Field
          label="Export options"
          description="Select the resources to include."
          group
        >
          <Checkbox label="Include images" defaultChecked />
          <Checkbox label="Include metadata" />
          <Checkbox label="Include thumbnails" />
        </Field>

        <Field
          label="Disabled group"
          group
          disabled
        >
          <Checkbox label="Option A" />
          <Checkbox label="Option B" defaultChecked />
          <Switch label="Enable feature" />
        </Field>

        <Field
          label="Display mode"
          description="Choose the application's appearance."
          group
        >
          <SegmentedControl
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
              { value: 'system', label: 'System' },
            ]}
            defaultValue="dark"
          />
        </Field>
      </section>

      <section>
        <h3>Hidden Labels</h3>

        <Field label="Search projects" hideLabel>
          <TextInput placeholder="Search projects..." />
        </Field>

        <Field label="Export format" hideLabel>
          <Select options={formatOptions} />
        </Field>
      </section>

      <section>
        <h3>Form Validation</h3>

        <form
          className="playground__column"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
          }}
        >
          <Field
            label="Project name"
            required
            error={
              submitted && !projectName.trim()
                ? 'Enter a project name.'
                : undefined
            }
          >
            <TextInput
              value={projectName}
              onChange={(event) =>
                setProjectName(event.target.value)
              }
            />
          </Field>

          <Button type="submit">
            Validate form
          </Button>

          {submitted && projectName.trim() && (
            <span style={{ color: 'var(--os-success)' }}>
              Project name is valid.
            </span>
          )}
        </form>
      </section>

      <section>
        <h3>Configurable Field</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Field label="Size">
            <Select
              options={sizeOptions}
              value={size}
              onValueChange={(value) =>
                setSize(value as FieldSize)
              }
            />
          </Field>

          <Field label="Orientation">
            <Select
              options={orientationOptions}
              value={orientation}
              onValueChange={(value) =>
                setOrientation(value as FieldOrientation)
              }
            />
          </Field>

          <Field label="Label width">
            <NumberInput
              value={labelWidth}
              onValueChange={setLabelWidth}
              min={80}
              max={240}
              step={10}
              precision={0}
              suffix="px"
            />
          </Field>

          <Checkbox
            label="Disabled"
            checked={disabled}
            onCheckedChange={setDisabled}
          />

          <Checkbox
            label="Required"
            checked={required}
            onCheckedChange={setRequired}
          />

          <Checkbox
            label="Invalid"
            checked={invalid}
            onCheckedChange={setInvalid}
          />

          <Checkbox
            label="Full width"
            checked={fullWidth}
            onCheckedChange={setFullWidth}
          />

          <Checkbox
            label="Hide label"
            checked={hideLabel}
            onCheckedChange={setHideLabel}
          />

          <Checkbox
            label="Propagate properties"
            checked={propagateProps}
            onCheckedChange={setPropagateProps}
          />

          <Field
            label="Example input"
            description="Configured using Field properties."
            error={invalid ? 'Invalid value.' : undefined}
            size={size}
            orientation={orientation}
            labelWidth={labelWidth}
            disabled={disabled}
            required={required}
            invalid={invalid}
            fullWidth={fullWidth}
            hideLabel={hideLabel}
            propagateProps={propagateProps}
          >
            <TextInput placeholder="Example value" />
          </Field>
        </Panel>
      </section>
    </DemoSection>
  );
}