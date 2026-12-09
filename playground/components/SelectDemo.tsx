import { useState, type ReactNode } from 'react';

import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Panel,
  Select,
} from '../../src';

import type {
  SelectOption,
  SelectOptionGroup,
  SelectPlacement,
} from '../../src';

import { DemoSection } from './DemoSection';

function FileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
      <path d="M14 2v6h6M8 13h8M8 17h8" />
    </svg>
  );
}

function ImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="8" cy="8" r="2" />
      <path d="m21 15-5-5L5 21" />
    </svg>
  );
}

const basicOptions: SelectOption[] = [
  { value: 'png', label: 'PNG Image' },
  { value: 'jpeg', label: 'JPEG Image' },
  { value: 'webp', label: 'WebP Image' },
  { value: 'svg', label: 'SVG Vector' },
  { value: 'bmp', label: 'Bitmap Image', disabled: true },
];

const richOptions: SelectOption[] = [
  {
    value: 'png',
    label: 'PNG Image',
    description: 'Lossless raster image',
    icon: <ImageIcon />,
  },
  {
    value: 'jpeg',
    label: 'JPEG Image',
    description: 'Compressed raster image',
    icon: <ImageIcon />,
  },
  {
    value: 'webp',
    label: 'WebP Image',
    description: 'Optimized for the web',
    icon: <ImageIcon />,
  },
  {
    value: 'svg',
    label: 'SVG Vector',
    description: 'Scalable vector graphics',
    icon: <FileIcon />,
  },
  {
    value: 'pdf',
    label: 'PDF Document',
    description: 'Portable document format',
    icon: <FileIcon />,
  },
];

const groupedOptions: SelectOptionGroup[] = [
  {
    label: 'Image formats',
    options: richOptions.slice(0, 3),
  },
  {
    label: 'Document formats',
    options: [
      {
        value: 'pdf',
        label: 'PDF Document',
        icon: <FileIcon />,
      },
      {
        value: 'txt',
        label: 'Plain Text',
        icon: <FileIcon />,
      },
      {
        value: 'json',
        label: 'JSON Document',
        icon: <FileIcon />,
      },
    ],
  },
  {
    label: 'Unavailable formats',
    disabled: true,
    options: [
      { value: 'psd', label: 'Photoshop Document' },
      { value: 'ai', label: 'Illustrator Document' },
    ],
  },
];

const longOptions: SelectOption[] = Array.from(
  { length: 100 },
  (_, index) => ({
    value: `project-${index + 1}`,
    label: `Project ${String(index + 1).padStart(3, '0')}`,
    disabled: index % 10 === 9,
  }),
);

const placements: SelectPlacement[] = [
  'top-start',
  'top',
  'top-end',
  'bottom-start',
  'bottom',
  'bottom-end',
  'left-start',
  'left',
  'left-end',
  'right-start',
  'right',
  'right-end',
];

const placementOptions = placements.map((placement) => ({
  value: placement,
  label: placement,
}));

export function SelectDemo() {
  const [value, setValue] = useState('png');

  const [open, setOpen] = useState(false);

  const [dialogOpen, setDialogOpen] = useState(false);

  const [placement, setPlacement] =
    useState<SelectPlacement>('bottom-start');

  const [matchWidth, setMatchWidth] = useState(true);
  const [showCheck, setShowCheck] = useState(true);
  const [showIcon, setShowIcon] = useState(true);

  const [lastChange, setLastChange] = useState('None');
  const [formResult, setFormResult] = useState('Not submitted');

  return (
    <DemoSection
      title="Select"
      description="Custom dropdowns with grouped options, rich content, keyboard navigation and managed overlays."
    >
      <section>
        <h3>Basic Select</h3>

        <div className="playground__row">
          <Select
            options={basicOptions}
            defaultValue="png"
          />

          <Select
            options={basicOptions}
            placeholder="Choose a format"
          />

          <Select
            options={basicOptions}
            defaultValue="jpeg"
            disabled
          />

          <Select
            options={basicOptions}
            placeholder="Required"
            invalid
          />
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <Select
            size="sm"
            options={basicOptions}
          />

          <Select
            size="md"
            options={basicOptions}
          />

          <Select
            size="lg"
            options={basicOptions}
          />
        </div>
      </section>

      <section>
        <h3>Controlled Select</h3>

        <Select
          options={basicOptions}
          value={value}
          onValueChange={setValue}
          onChange={(event) => {
            setLastChange(event.target.value);
          }}
        />

        <div className="playground__row">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setValue('png')}
          >
            Select PNG
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setValue('svg')}
          >
            Select SVG
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setValue('')}
          >
            Clear
          </Button>
        </div>

        <span className="playground__muted">
          Value: {value || '(empty)'}
        </span>

        <span className="playground__muted">
          Last native change: {lastChange}
        </span>
      </section>

      <section>
        <h3>Controlled Opening</h3>

        <Select
          options={basicOptions}
          open={open}
          onOpenChange={setOpen}
        />

        <Button
          variant="secondary"
          onClick={() => setOpen(true)}
        >
          Open programmatically
        </Button>
      </section>

      <section>
        <h3>Icons and Descriptions</h3>

        <Select
          options={richOptions}
          defaultValue="png"
          style={{ width: 300 }}
        />
      </section>

      <section>
        <h3>Grouped Options</h3>

        <Select
          groups={groupedOptions}
          placeholder="Choose a file format"
          style={{ width: 300 }}
        />
      </section>

      <section>
        <h3>Placement and Appearance</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Field label="Placement">
            <Select
              options={placementOptions}
              value={placement}
              onValueChange={(nextValue) =>
                setPlacement(nextValue as SelectPlacement)
              }
              fullWidth
            />
          </Field>

          <Checkbox
            label="Match trigger width"
            checked={matchWidth}
            onCheckedChange={setMatchWidth}
          />

          <Checkbox
            label="Show selected checkmark"
            checked={showCheck}
            onCheckedChange={setShowCheck}
          />

          <Checkbox
            label="Show selected icon"
            checked={showIcon}
            onCheckedChange={setShowIcon}
          />

          <Select
            options={richOptions}
            placement={placement}
            matchAnchorWidth={matchWidth}
            showCheck={showCheck}
            showSelectedIcon={showIcon}
            maxWidth={360}
            fullWidth
          />
        </Panel>
      </section>

      <section>
        <h3>Long Scrollable List</h3>

        <Select
          options={longOptions}
          placeholder="Choose a project"
          maxHeight={240}
          style={{ width: 280 }}
        />
      </section>

      <section>
        <h3>Empty Options</h3>

        <Select
          options={[]}
          placeholder="No projects"
        />
      </section>

      <section>
        <h3>Field Integration</h3>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            maxWidth: 400,
          }}
        >
          <Field
            label="Output format"
            description="Choose your preferred export format."
            required
          >
            <Select
              options={basicOptions}
              placeholder="Choose a format"
              fullWidth
            />
          </Field>

          <Field
            label="Invalid selection"
            error="Please choose a format."
          >
            <Select
              options={basicOptions}
              placeholder="Choose a format"
              fullWidth
            />
          </Field>

          <Field label="Disabled selection" disabled>
            <Select
              options={basicOptions}
              fullWidth
            />
          </Field>
        </div>
      </section>

      <section>
        <h3>Native Form Integration</h3>

        <form
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            maxWidth: 400,
          }}
          onSubmit={(event) => {
            event.preventDefault();

            const data = new FormData(event.currentTarget);

            setFormResult(
              JSON.stringify(Object.fromEntries(data)),
            );
          }}
        >
          <Field label="Export format" required>
            <Select
              name="format"
              options={basicOptions}
              placeholder="Choose a format"
              required
              fullWidth
            />
          </Field>

          <Field label="Project">
            <Select
              name="project"
              options={longOptions}
              defaultValue="project-1"
              fullWidth
            />
          </Field>

          <div className="playground__row">
            <Button type="submit">
              Submit
            </Button>

            <Button type="reset" variant="secondary">
              Reset
            </Button>
          </div>

          <span className="playground__muted">
            {formResult}
          </span>
        </form>
      </section>

      <section>
        <h3>Select Inside Dialog</h3>

        <Button onClick={() => setDialogOpen(true)}>
          Open Dialog
        </Button>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Export settings"
          footer={
            <Button onClick={() => setDialogOpen(false)}>
              Done
            </Button>
          }
        >
          <Field label="Output format">
            <Select
              groups={groupedOptions}
              placeholder="Choose a format"
              fullWidth
            />
          </Field>
        </Dialog>
      </section>
    </DemoSection>
  );
}