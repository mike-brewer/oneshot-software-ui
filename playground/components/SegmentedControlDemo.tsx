import { useState } from 'react';

import {
  SegmentedControl,
  Select,
  type SegmentedControlOption,
} from '../../src';

import { DemoSection } from './DemoSection';

type IconName = 'list' | 'grid' | 'image';

function DemoIcon({
  name,
}: {
  name: IconName;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'list' && (
        <>
          <path d="M8 6h13M8 12h13M8 18h13" />
          <path d="M3 6h.01M3 12h.01M3 18h.01" />
        </>
      )}

      {name === 'grid' && (
        <>
          <rect x="3" y="3" width="7" height="7" />
          <rect x="14" y="3" width="7" height="7" />
          <rect x="3" y="14" width="7" height="7" />
          <rect x="14" y="14" width="7" height="7" />
        </>
      )}

      {name === 'image' && (
        <>
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="2"
          />

          <circle cx="8.5" cy="8.5" r="1.5" />

          <path d="m21 15-5-5L5 21" />
        </>
      )}
    </svg>
  );
}

const qualityOptions: SegmentedControlOption[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const viewOptions: SegmentedControlOption[] = [
  {
    value: 'list',
    label: 'List',
    icon: <DemoIcon name="list" />,
  },
  {
    value: 'grid',
    label: 'Grid',
    icon: <DemoIcon name="grid" />,
  },
  {
    value: 'preview',
    label: 'Preview',
    icon: <DemoIcon name="image" />,
  },
];

export function SegmentedControlDemo() {
  const [quality, setQuality] =
    useState('medium');

  const [view, setView] = useState('grid');

  return (
    <DemoSection
      title="SegmentedControl"
      description="Compact, mutually exclusive selections with optional icons."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          <SegmentedControl
            size="sm"
            options={qualityOptions}
            defaultValue="medium"
            aria-label="Small quality selector"
          />

          <SegmentedControl
            size="md"
            options={qualityOptions}
            defaultValue="medium"
            aria-label="Medium quality selector"
          />

          <SegmentedControl
            size="lg"
            options={qualityOptions}
            defaultValue="medium"
            aria-label="Large quality selector"
          />
        </div>
      </section>

      <section>
        <h3>Variants</h3>

        <div className="playground__row">
          <SegmentedControl
            variant="default"
            options={qualityOptions}
            defaultValue="medium"
            aria-label="Default quality selector"
          />

          <SegmentedControl
            variant="primary"
            options={qualityOptions}
            defaultValue="medium"
            aria-label="Primary quality selector"
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__column">
          <SegmentedControl
            options={qualityOptions}
            defaultValue="medium"
            disabled
            aria-label="Disabled quality selector"
          />

          <SegmentedControl
            options={[
              {
                value: 'a',
                label: 'Option A',
              },
              {
                value: 'b',
                label: 'Option B',
                disabled: true,
              },
              {
                value: 'c',
                label: 'Option C',
              },
            ]}
            aria-label="Selector with disabled option"
          />
        </div>
      </section>

      <section>
        <h3>Icons and Labels</h3>

        <SegmentedControl
          options={viewOptions}
          defaultValue="grid"
          aria-label="View mode"
        />
      </section>

      <section>
        <h3>Icon Only</h3>

        <SegmentedControl
          options={[
            {
              value: 'list',
              icon: <DemoIcon name="list" />,
              title: 'List view',
              ariaLabel: 'List view',
            },
            {
              value: 'grid',
              icon: <DemoIcon name="grid" />,
              title: 'Grid view',
              ariaLabel: 'Grid view',
            },
            {
              value: 'preview',
              icon: <DemoIcon name="image" />,
              title: 'Preview',
              ariaLabel: 'Preview',
            },
          ]}
          defaultValue="grid"
          aria-label="Icon view selector"
        />
      </section>

      <section>
        <h3>Full Width</h3>

        <SegmentedControl
          fullWidth
          options={[
            { value: 'mm', label: 'Millimeters' },
            { value: 'cm', label: 'Centimeters' },
            { value: 'in', label: 'Inches' },
          ]}
          defaultValue="mm"
          aria-label="Measurement units"
        />
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <SegmentedControl
            options={qualityOptions}
            value={quality}
            onValueChange={setQuality}
            aria-label="Default controlled quality"
          />

          <SegmentedControl
            variant="primary"
            options={qualityOptions}
            value={quality}
            onValueChange={setQuality}
            aria-label="Primary controlled quality"
          />

          <span className="playground__muted">
            Selected quality: {quality}
          </span>
        </div>
      </section>

      <section>
        <h3>Select Synchronization</h3>

        <div className="playground__row">
          <SegmentedControl
            options={viewOptions}
            value={view}
            onValueChange={setView}
            aria-label="Segmented view selector"
          />

          <Select
            options={[
              {
                value: 'list',
                label: 'List view',
              },
              {
                value: 'grid',
                label: 'Grid view',
              },
              {
                value: 'preview',
                label: 'Preview',
              },
            ]}
            value={view}
            onValueChange={setView}
            aria-label="Dropdown view selector"
          />
        </div>

        <span className="playground__muted">
          Current view: {view}
        </span>
      </section>
    </DemoSection>
  );
}