import { useState } from 'react';

import {
  Button,
  IconButton,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarSpacer,
  Select,
  Checkbox,
  Field,
  Panel,
  Menu,
} from '../../src';

import type {
  ToolbarOrientation,
  ToolbarVariant,
  ToolbarSize,
} from '../../src';

import { DemoSection } from './DemoSection';

type IconName =
  | 'new'
  | 'save'
  | 'undo'
  | 'redo'
  | 'copy'
  | 'delete'
  | 'settings';

const iconPaths: Record<IconName, string> = {
  new: 'M12 5v14M5 12h14',
  save: 'M4 3h13l3 3v15H4Z M8 3v7h8V3 M8 21v-7h8v7',
  undo: 'M9 5l-6 6 6 6M3 11h11a6 6 0 0 1 6 6',
  redo: 'M15 5l6 6-6 6M21 11H10a6 6 0 0 0-6 6',
  copy: 'M8 8h12v12H8Z M16 8V4H4v12h4',
  delete: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15',
  settings: 'M4 7h16M4 12h16M4 17h16M8 4v6M16 9v6M10 14v6',
};

function DemoIcon({ name }: { name: IconName }) {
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
      <path d={iconPaths[name]} />
    </svg>
  );
}

const orientationOptions = [
  { value: 'horizontal', label: 'Horizontal' },
  { value: 'vertical', label: 'Vertical' },
];

const variantOptions = [
  { value: 'default', label: 'Default' },
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' },
  { value: 'ghost', label: 'Ghost' },
];

const sizeOptions = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
];

function ExampleActions({
  size = 'md',
}: {
  size?: ToolbarSize;
}) {
  return (
    <>
      <ToolbarGroup>
        <IconButton
          icon={<DemoIcon name="new" />}
          aria-label="New project"
          tooltipShortcut="Ctrl+N"
          size={size}
          variant="ghost"
        />

        <IconButton
          icon={<DemoIcon name="save" />}
          aria-label="Save project"
          tooltipShortcut="Ctrl+S"
          size={size}
          variant="ghost"
        />
      </ToolbarGroup>

      <ToolbarSeparator />

      <ToolbarGroup>
        <IconButton
          icon={<DemoIcon name="undo" />}
          aria-label="Undo"
          tooltipShortcut="Ctrl+Z"
          size={size}
          variant="ghost"
        />

        <IconButton
          icon={<DemoIcon name="redo" />}
          aria-label="Redo"
          tooltipShortcut="Ctrl+Y"
          size={size}
          variant="ghost"
        />
      </ToolbarGroup>

      <ToolbarSeparator />

      <IconButton
        icon={<DemoIcon name="delete" />}
        aria-label="Delete"
        size={size}
        variant="ghost"
      />
    </>
  );
}

export function ToolbarDemo() {
  const [orientation, setOrientation] =
    useState<ToolbarOrientation>('horizontal');

  const [variant, setVariant] =
    useState<ToolbarVariant>('default');

  const [size, setSize] =
    useState<ToolbarSize>('md');

  const [fullWidth, setFullWidth] =
    useState(false);

  const [wrap, setWrap] =
    useState(false);

  return (
    <DemoSection
      title="Toolbar"
      description="Grouped actions, automatic separators, flexible spacing and orientation."
    >
      <section>
        <h3>Horizontal Toolbar</h3>

        <Toolbar aria-label="Project tools">
          <ExampleActions />
        </Toolbar>
      </section>

      <section>
        <h3>Vertical Toolbar</h3>

        <div className="playground__row">
          <Toolbar
            orientation="vertical"
            aria-label="Vertical project tools"
          >
            <ExampleActions />
          </Toolbar>
        </div>
      </section>

      <section>
        <h3>Variants</h3>

        <div className="playground__column">
          {variantOptions.map((option) => (
            <div key={option.value}>
              <Toolbar
                variant={option.value as ToolbarVariant}
                aria-label={`${option.label} toolbar`}
              >
                <ExampleActions />
              </Toolbar>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          {sizeOptions.map((option) => (
            <div key={option.value}>
              <Toolbar
                size={option.value as ToolbarSize}
                aria-label={`${option.label} toolbar`}
              >
                <ExampleActions
                  size={option.value as ToolbarSize}
                />
              </Toolbar>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3>Flexible Spacer</h3>

        <Toolbar fullWidth>
          <ToolbarGroup>
            <Button variant="ghost" size="sm">
              File
            </Button>

            <Button variant="ghost" size="sm">
              Edit
            </Button>

            <Button variant="ghost" size="sm">
              View
            </Button>
          </ToolbarGroup>

          <ToolbarSpacer />

          <ToolbarGroup>
            <IconButton
              icon={<DemoIcon name="settings" />}
              aria-label="Settings"
              variant="ghost"
              size="sm"
            />

            <Button size="sm">
              Export
            </Button>
          </ToolbarGroup>
        </Toolbar>
      </section>

      <section>
        <h3>Vertical Spacer</h3>

        <div className="playground__row">
          <Toolbar
            orientation="vertical"
            style={{ height: 280 }}
          >
            <ToolbarGroup>
              <IconButton
                icon={<DemoIcon name="new" />}
                aria-label="New"
                variant="ghost"
              />

              <IconButton
                icon={<DemoIcon name="copy" />}
                aria-label="Copy"
                variant="ghost"
              />
            </ToolbarGroup>

            <ToolbarSpacer />

            <ToolbarSeparator />

            <IconButton
              icon={<DemoIcon name="settings" />}
              aria-label="Settings"
              variant="ghost"
            />
          </Toolbar>
        </div>
      </section>

      <section>
        <h3>Menu and Select Integration</h3>

        <Toolbar fullWidth wrap>
          <Menu
            trigger="File"
            variant="ghost"
            items={[
              { id: 'new', label: 'New project' },
              { id: 'open', label: 'Open project' },
              { id: 'save', label: 'Save project' },
            ]}
          />

          <ToolbarSeparator />

          <Select
            options={[
              { value: 'png', label: 'PNG' },
              { value: 'jpeg', label: 'JPEG' },
              { value: 'svg', label: 'SVG' },
            ]}
            defaultValue="png"
            style={{ width: 120 }}
          />

          <ToolbarSpacer />

          <Button tooltip="Export current project">
            Export
          </Button>
        </Toolbar>
      </section>

      <section>
        <h3>Configurable Toolbar</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Field label="Orientation">
            <Select
              options={orientationOptions}
              value={orientation}
              onValueChange={(value) =>
                setOrientation(
                  value as ToolbarOrientation,
                )
              }
              fullWidth
            />
          </Field>

          <Field label="Variant">
            <Select
              options={variantOptions}
              value={variant}
              onValueChange={(value) =>
                setVariant(value as ToolbarVariant)
              }
              fullWidth
            />
          </Field>

          <Field label="Size">
            <Select
              options={sizeOptions}
              value={size}
              onValueChange={(value) =>
                setSize(value as ToolbarSize)
              }
              fullWidth
            />
          </Field>

          <Checkbox
            label="Full width"
            checked={fullWidth}
            onCheckedChange={setFullWidth}
          />

          <Checkbox
            label="Allow wrapping"
            checked={wrap}
            onCheckedChange={setWrap}
          />

          <div style={{ minWidth: 0 }}>
            <Toolbar
              orientation={orientation}
              variant={variant}
              size={size}
              fullWidth={fullWidth}
              wrap={wrap}
            >
              <ExampleActions size={size} />
            </Toolbar>
          </div>
        </Panel>
      </section>
    </DemoSection>
  );
}