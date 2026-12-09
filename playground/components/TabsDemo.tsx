import { useState } from 'react';

import {
  Tabs,
  Panel,
  Field,
  TextInput,
  TextArea,
  NumberInput,
  Select,
  SegmentedControl,
  Switch,
  Slider,
  Button,
  Separator,
  type TabsItem,
  type TabsVariant,
} from '../../src';

import { DemoSection } from './DemoSection';

const basicItems: TabsItem[] = [
  {
    value: 'general',
    label: 'General',
    content: (
      <div>
        This is the General tab.
      </div>
    ),
  },
  {
    value: 'appearance',
    label: 'Appearance',
    content: (
      <div>
        This is the Appearance tab.
      </div>
    ),
  },
  {
    value: 'advanced',
    label: 'Advanced',
    content: (
      <div>
        This is the Advanced tab.
      </div>
    ),
  },
];

const variants: TabsVariant[] = [
  'underline',
  'filled',
  'pill',
];

function GeneralSettings() {
  return (
    <div className="playground__column">
      <Field
        label="Project name"
        required
      >
        <TextInput
          defaultValue="My Project"
          fullWidth
        />
      </Field>

      <Field
        label="Description"
        description="Optional project description."
      >
        <TextArea
          fullWidth
          rows={3}
        />
      </Field>

      <Field label="Default format">
        <Select
          fullWidth
          options={[
            {
              value: 'png',
              label: 'PNG Image',
            },
            {
              value: 'jpg',
              label: 'JPEG Image',
            },
            {
              value: 'svg',
              label: 'SVG Vector',
            },
          ]}
        />
      </Field>
    </div>
  );
}

function AppearanceSettings() {
  return (
    <div className="playground__column">
      <Field label="Color theme">
        <Select
          fullWidth
          options={[
            {
              value: 'dark',
              label: 'Dark',
            },
            {
              value: 'light',
              label: 'Light',
            },
            {
              value: 'system',
              label: 'System',
            },
          ]}
        />
      </Field>

      <Field label="Interface scale">
        <Slider
          fullWidth
          min={75}
          max={150}
          step={5}
          defaultValue={100}
          showValue
          formatValue={(v) => `${v}%`}
        />
      </Field>

      <Separator />

      <Switch
        label="Show grid"
        defaultChecked
      />

      <Switch
        label="Show rulers"
        defaultChecked
      />

      <Switch label="Show guides" />
    </div>
  );
}

function AdvancedSettings() {
  return (
    <div className="playground__column">
      <Switch
        label="Hardware acceleration"
        defaultChecked
      />

      <Switch label="Enable debug mode" />

      <Separator />

      <Field
        label="Autosave interval"
        description="Time between automatic saves."
      >
        <NumberInput
          fullWidth
          min={1}
          max={60}
          defaultValue={5}
          suffix="min"
        />
      </Field>

      <Field label="Cache limit">
        <NumberInput
          fullWidth
          min={128}
          max={4096}
          step={128}
          defaultValue={512}
          suffix="MB"
        />
      </Field>
    </div>
  );
}

const settingsItems: TabsItem[] = [
  {
    value: 'general',
    label: 'General',
    content: <GeneralSettings />,
  },
  {
    value: 'appearance',
    label: 'Appearance',
    content: <AppearanceSettings />,
  },
  {
    value: 'advanced',
    label: 'Advanced',
    content: <AdvancedSettings />,
  },
];

function StateExample() {
  const [count, setCount] = useState(0);

  return (
    <div className="playground__column">
      <TextInput
        placeholder="Enter some text..."
        fullWidth
        aria-label="State preservation example"
      />

      <Button
        onClick={() =>
          setCount((value) => value + 1)
        }
      >
        Clicked {count} times
      </Button>
    </div>
  );
}

const stateItems: TabsItem[] = [
  {
    value: 'first',
    label: 'First',
    content: <StateExample />,
  },
  {
    value: 'second',
    label: 'Second',
    content: (
      <div>
        Switch back to the first tab.
      </div>
    ),
  },
];

export function TabsDemo() {
  const [activeTab, setActiveTab] =
    useState('general');

  return (
    <DemoSection
      title="Tabs"
      description="Accessible content navigation with multiple visual variants, keyboard controls and state preservation."
    >
      <section>
        <h3>Variants</h3>

        <div className="playground__column">
          {variants.map((variant) => (
            <Panel
              key={variant}
              header={variant}
              padding="none"
              headerStyle={{ padding: 12 }}
            >
              <Tabs
                items={basicItems}
                variant={variant}
                ariaLabel={`${variant} tabs`}
              />
            </Panel>
          ))}
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          {(['sm', 'md', 'lg'] as const).map(
            (size) => (
              <Tabs
                key={size}
                size={size}
                items={basicItems}
                ariaLabel={`${size} tabs`}
              />
            ),
          )}
        </div>
      </section>

      <section>
        <h3>Equal Width</h3>

        <Tabs
          items={basicItems}
          equalWidth
          ariaLabel="Equal width tabs"
        />

        <Tabs
          items={basicItems}
          variant="filled"
          equalWidth
          ariaLabel="Equal width filled tabs"
        />
      </section>

      <section>
        <h3>Disabled Tabs</h3>

        <Tabs
          ariaLabel="Tabs with disabled item"
          items={[
            {
              value: 'available',
              label: 'Available',
              content: (
                <div>Available content</div>
              ),
            },
            {
              value: 'unavailable',
              label: 'Unavailable',
              disabled: true,
              content: (
                <div>Unavailable content</div>
              ),
            },
            {
              value: 'other',
              label: 'Other',
              content: (
                <div>Other content</div>
              ),
            },
          ]}
        />
      </section>

      <section>
        <h3>Tabs With Icons</h3>

        <Tabs
          ariaLabel="Tabs with icons"
          items={[
            {
              value: 'files',
              label: 'Files',
              icon: (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M3 5h7l2 3h9v12H3z" />
                </svg>
              ),
              content: <div>Project files</div>,
            },
            {
              value: 'settings',
              label: 'Settings',
              icon: (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="7" />
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                </svg>
              ),
              content: (
                <div>Project settings</div>
              ),
            },
          ]}
        />
      </section>

      <section>
        <h3>Vertical Orientation</h3>

        <Panel padding="none">
          <Tabs
            items={settingsItems}
            orientation="vertical"
            ariaLabel="Vertical settings tabs"
            style={{ minHeight: 320 }}
          />
        </Panel>
      </section>

      <section>
        <h3>Controlled Selection</h3>

        <SegmentedControl
          aria-label="Select active tab"
          value={activeTab}
          onValueChange={setActiveTab}
          options={[
            {
              value: 'general',
              label: 'General',
            },
            {
              value: 'appearance',
              label: 'Appearance',
            },
            {
              value: 'advanced',
              label: 'Advanced',
            },
          ]}
        />

        <Tabs
          items={basicItems}
          value={activeTab}
          onValueChange={setActiveTab}
          ariaLabel="Controlled tabs"
        />

        <span className="playground__muted">
          Active tab: {activeTab}
        </span>
      </section>

      <section>
        <h3>Keyboard Activation</h3>

        <Panel
          header="Automatic Activation"
          padding="none"
          headerStyle={{ padding: 12 }}
        >
          <Tabs
            items={basicItems}
            activationMode="automatic"
            ariaLabel="Automatic activation"
          />
        </Panel>

        <Panel
          header="Manual Activation"
          padding="none"
          headerStyle={{ padding: 12 }}
        >
          <Tabs
            items={basicItems}
            activationMode="manual"
            ariaLabel="Manual activation"
          />
        </Panel>

        <span className="playground__muted">
          Focus a tab and use the arrow keys.
          Manual activation requires Enter
          or Space to select the focused tab.
        </span>
      </section>

      <section>
        <h3>State Preservation</h3>

        <Panel
          header="Keep Mounted"
          padding="none"
          headerStyle={{ padding: 12 }}
        >
          <Tabs
            items={stateItems}
            keepMounted
            ariaLabel="Preserved state tabs"
          />
        </Panel>

        <Panel
          header="Unmount Inactive Content"
          padding="none"
          headerStyle={{ padding: 12 }}
        >
          <Tabs
            items={stateItems}
            keepMounted={false}
            ariaLabel="Unmounting tabs"
          />
        </Panel>

        <span className="playground__muted">
          Enter text and increment the counter,
          then switch tabs. The first example
          preserves state; the second resets it.
        </span>
      </section>

      <section>
        <h3>Example Settings Window</h3>

        <Panel
          header="Application Settings"
          padding="none"
          headerStyle={{
            padding: 16,
            backgroundColor: '#292929',
          }}
          footer={
            <>
              <Button variant="secondary">
                Cancel
              </Button>

              <Button>Apply Changes</Button>
            </>
          }
          footerStyle={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: 12,
            gap: 8,
          }}
        >
          <Tabs
            items={settingsItems}
            variant="underline"
            equalWidth
            keepMounted
            ariaLabel="Application settings"
          />
        </Panel>
      </section>
    </DemoSection>
  );
}