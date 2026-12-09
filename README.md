# OneShot UI

[![npm version](https://img.shields.io/npm/v/@oneshot-software/ui)](https://www.npmjs.com/package/@oneshot-software/ui)
[![npm downloads](https://img.shields.io/npm/dm/@oneshot-software/ui)](https://www.npmjs.com/package/@oneshot-software/ui)

A reusable React component library by **OneShot Software**, designed for consistent, practical application interfaces.

OneShot UI provides controls, form elements, layout components, overlays, navigation, icons, and feedback components for React applications.

## Features

- Reusable React components with TypeScript support.
- SCSS-based styling and consistent interface design.
- Common controls for forms, application layouts, navigation, and feedback.
- Suitable for dashboards, desktop utilities, and web applications.
- Distributed independently through npm.

## Installation

```bash
npm install @oneshot-software/ui
```

Or with pnpm:

```bash
pnpm add @oneshot-software/ui
```

Import the package styles from the application entry point:

```tsx
import "@oneshot-software/ui/styles.css";
import "@oneshot-software/ui/icons.css";
```

OneShot UI supports React 18 and React 19.

## Getting Started

```tsx
import { Button } from "@oneshot-software/ui";

export default function App() {
  return (
    <Button onClick={() => console.log("Hello from OneShot UI!")}>
      Get started
    </Button>
  );
}
```

## Component Reference

The following components are exported from `@oneshot-software/ui`.

| Category | Components |
| --- | --- |
| Icons | `Icon`, `IconButton` |
| Buttons | `Button` |
| Text inputs | `TextInput`, `TextArea`, `NumberInput` |
| Selection controls | `Checkbox`, `Switch`, `Slider`, `SegmentedControl`, `Select`, `SelectionBrowser` |
| Forms | `Field` |
| Layout | `Panel`, `Separator`, `Toolbar`, `ToolbarGroup`, `ToolbarSpacer`, `ToolbarSeparator`, `Tabs`, `Row`, `Column` |
| Navigation | `Menu`, `Tabs` |
| Overlays | `Dialog`, `Tooltip` |
| Feedback | `ProgressBar`, `Toast`, `ToastProvider`, `useToast` |

### Button

```tsx
import { Button } from "@oneshot-software/ui";

<Button variant="primary">Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="danger">Delete</Button>

<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>

<Button leftIcon={<span>+</span>}>Create</Button>
<Button rightIcon={<span>→</span>}>Continue</Button>
<Button loading>Saving</Button>
<Button disabled>Disabled</Button>
<Button fullWidth>Generate sample</Button>

<Button
  tooltip="Save the current project"
  tooltipShortcut="Ctrl+S"
  tooltipPlacement="bottom"
>
  Save
</Button>
```

### IconButton

```tsx
import { IconButton, Icon } from "@oneshot-software/ui";

<IconButton
  icon={<Icon name="add" />}
  aria-label="Create"
  tooltip="Create a new item"
/>

<IconButton
  icon={<Icon name="delete" />}
  aria-label="Delete"
  variant="danger"
/>
```

### Icon

```tsx
import { Icon } from "@oneshot-software/ui";

<Icon name="settings" />
<Icon name="favorite" filled />
<Icon name="search" size="lg" />
<Icon name="warning" size={24} grade={200} />
```

### TextInput

```tsx
import { useState } from "react";
import { TextInput } from "@oneshot-software/ui";

const [value, setValue] = useState("");

<TextInput
  value={value}
  onChange={(event) => setValue(event.target.value)}
  placeholder="Search..."
  leftIcon={<span>⌕</span>}
  fullWidth
/>

<TextInput type="email" placeholder="Email address" />
<TextInput type="password" placeholder="Password" />
<TextInput acceptCharacters="a-zA-Z0-9" placeholder="Alphanumeric" />
<TextInput textCase="uppercase" placeholder="Uppercase" />
<TextInput invalid defaultValue="Invalid value" />
<TextInput disabled placeholder="Disabled" />
<TextInput readOnly defaultValue="Read-only" />
<TextInput borderWidth="thin" borderRadius="lg" />
```

### TextArea

```tsx
import { TextArea } from "@oneshot-software/ui";

<TextArea
  placeholder="Describe the project..."
  rows={5}
  fullWidth
/>

<TextArea resize="none" />
<TextArea invalid defaultValue="Invalid value" />
<TextArea disabled placeholder="Disabled" />
```

### NumberInput

```tsx
import { NumberInput } from "@oneshot-software/ui";

<NumberInput
  value={128}
  min={1}
  max={4096}
  step={1}
  controlsPosition="right"
  suffix="px"
/>

<NumberInput size="sm" />
<NumberInput size="md" />
<NumberInput size="lg" />
```

### Checkbox

```tsx
import { useState } from "react";
import { Checkbox } from "@oneshot-software/ui";

const [enabled, setEnabled] = useState(false);

<Checkbox
  label="Enable notifications"
  checked={enabled}
  onCheckedChange={setEnabled}
/>

<Checkbox label="Disabled" disabled />
<Checkbox label="Indeterminate" indeterminate />
<Checkbox label="Invalid" invalid />
```

### Switch

```tsx
import { Switch } from "@oneshot-software/ui";

<Switch label="Dark mode" />
<Switch label="Left label" labelPosition="left" />
<Switch size="sm" />
<Switch size="md" />
<Switch size="lg" />
<Switch label="Disabled" disabled />
```

### Slider

```tsx
import { Slider } from "@oneshot-software/ui";

<Slider
  min={0}
  max={100}
  defaultValue={50}
  label="Volume"
  showValue
/>

<Slider min={-100} max={100} defaultValue={0} variant="centered" />
<Slider size="sm" />
<Slider size="lg" />
```

### SegmentedControl

```tsx
import { SegmentedControl } from "@oneshot-software/ui";

<SegmentedControl
  options={[
    { value: "list", label: "List" },
    { value: "grid", label: "Grid" },
    { value: "table", label: "Table" },
  ]}
  defaultValue="grid"
/>
```

### Select

```tsx
import { useState } from "react";
import { Select } from "@oneshot-software/ui";
import type { SelectOption, SelectOptionGroup } from "@oneshot-software/ui";

const [format, setFormat] = useState("png");

const options: SelectOption[] = [
  { value: "png", label: "PNG Image" },
  { value: "jpeg", label: "JPEG Image" },
  { value: "webp", label: "WebP Image" },
  { value: "svg", label: "SVG Vector" },
];

<Select
  options={options}
  value={format}
  onValueChange={setFormat}
  placeholder="Choose a format"
  fullWidth
/>

<Select
  options={[
    {
      value: "png",
      label: "PNG Image",
      description: "Lossless raster image",
      icon: <Icon name="image" />,
    },
  ]}
/>

const groups: SelectOptionGroup[] = [
  {
    label: "Images",
    options: [
      { value: "png", label: "PNG" },
      { value: "jpeg", label: "JPEG" },
    ],
  },
  {
    label: "Documents",
    options: [
      { value: "pdf", label: "PDF" },
      { value: "txt", label: "Text" },
    ],
  },
];

<Select groups={groups} placeholder="Choose a file type" />
<Select options={options} placement="bottom-start" />
<Select options={options} maxHeight={240} matchAnchorWidth />
<Select options={options} disabled />
<Select options={options} invalid />
```

### SelectionBrowser

```tsx
import { useState } from "react";
import { SelectionBrowser } from "@oneshot-software/ui";

const [selection, setSelection] = useState("piano");

<SelectionBrowser
  title="Choose an instrument"
  value={selection}
  onValueChange={setSelection}
  searchable
  showNavigation
  showDescriptions
  categories={[
    { id: "keys", label: "Keys", icon: "🎹" },
  ]}
  options={[
    {
      value: "piano",
      label: "Piano",
      category: "keys",
      description: "Acoustic piano",
    },
  ]}
/>
```

### Field

```tsx
import { Field, TextInput, TextArea, Select } from "@oneshot-software/ui";

<Field
  label="Project name"
  description="Enter a unique name."
  required
>
  <TextInput placeholder="My project" />
</Field>

<Field label="Description" optional>
  <TextArea rows={3} placeholder="Describe the project..." />
</Field>

<Field label="Email" error="Enter a valid email address.">
  <TextInput type="email" />
</Field>

<Field
  label="Format"
  orientation="horizontal"
  labelWidth={120}
>
  <Select
    options={[
      { value: "png", label: "PNG" },
      { value: "jpeg", label: "JPEG" },
    ]}
  />
</Field>

<Field label="Disabled field" disabled>
  <TextInput value="Unavailable" readOnly />
</Field>
```

### Panel

```tsx
import { Panel } from "@oneshot-software/ui";

<Panel
  header="Project settings"
  variant="outline"
>
  Panel content
</Panel>

<Panel
  header="Advanced"
  collapsible
  defaultCollapsed={false}
  variant="subtle"
>
  Collapsible content
</Panel>
```

### Separator

```tsx
import { Separator } from "@oneshot-software/ui";

<Separator />
<Separator orientation="vertical" />
<Separator label="Details" labelPosition="start" />
<Separator variant="dashed" spacing="lg" />
```

### Toolbar

```tsx
import {
  Icon,
  IconButton,
  Toolbar,
  ToolbarGroup,
  ToolbarSeparator,
  ToolbarSpacer,
} from "@oneshot-software/ui";

<Toolbar aria-label="Formatting">
  <ToolbarGroup>
    <IconButton icon={<Icon name="undo" />} aria-label="Undo" />
    <IconButton icon={<Icon name="redo" />} aria-label="Redo" />
  </ToolbarGroup>

  <ToolbarSeparator />
  <ToolbarSpacer />

  <ToolbarGroup>
    <IconButton icon={<Icon name="settings" />} aria-label="Settings" />
  </ToolbarGroup>
</Toolbar>
```

### Tabs

```tsx
import { Tabs } from "@oneshot-software/ui";
import type { TabsItem } from "@oneshot-software/ui";

const tabs: TabsItem[] = [
  { value: "general", label: "General", content: <p>General settings</p> },
  { value: "appearance", label: "Appearance", content: <p>Appearance settings</p> },
  { value: "advanced", label: "Advanced", content: <p>Advanced settings</p> },
];

<Tabs items={tabs} defaultValue="general" />
<Tabs items={tabs} variant="underline" />
<Tabs items={tabs} variant="filled" />
<Tabs items={tabs} variant="pill" />
<Tabs items={tabs} orientation="vertical" />
```

### Row and Column

```tsx
import { Row, Column } from "@oneshot-software/ui";

<Row>
  <span>Left</span>
  <span>Right</span>
</Row>

<Column>
  <span>Top</span>
  <span>Bottom</span>
</Column>
```

### Dialog

```tsx
import { useState } from "react";
import { Button, Dialog, Field, TextInput } from "@oneshot-software/ui";

function CreateProjectDialog() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Create project</Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Create project"
        description="Enter a name for the new project."
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => setOpen(false)}>Create</Button>
          </>
        }
      >
        <Field label="Project name" required>
          <TextInput placeholder="My project" fullWidth />
        </Field>
      </Dialog>
    </>
  );
}
```

### Tooltip

```tsx
import { Button, Tooltip } from "@oneshot-software/ui";

<Tooltip content="Export to a local file" placement="bottom">
  <Button>Export</Button>
</Tooltip>

<Tooltip
  content="Save"
  placement="top"
  delay={500}
>
  <Button>Save</Button>
</Tooltip>
```

### Menu

```tsx
import { useState } from "react";
import { Button, Menu } from "@oneshot-software/ui";
import type { MenuItem } from "@oneshot-software/ui";

const [open, setOpen] = useState(false);

const items: MenuItem[] = [
  { id: "open", type: "item", label: "Open", onSelect: () => console.log("Open") },
  { id: "rename", type: "item", label: "Rename", shortcut: "F2" },
  { type: "separator" },
  { id: "delete", type: "item", label: "Delete", danger: true },
];

<Menu
  items={items}
  trigger={<Button>Actions</Button>}
  open={open}
  onOpenChange={setOpen}
  placement="bottom-start"
/>
```

### ProgressBar

```tsx
import { ProgressBar } from "@oneshot-software/ui";

<ProgressBar value={64} max={100} label="Upload" showValue />
<ProgressBar value={30} variant="success" size="sm" />
<ProgressBar value={70} variant="warning" striped animated />
<ProgressBar indeterminate label="Processing" indeterminateLabel="Working..." />
```

### Toast

```tsx
import { Button, ToastProvider, useToast } from "@oneshot-software/ui";

function NotificationButtons() {
  const toast = useToast();

  return (
    <>
      <Button onClick={() => toast.success("Project created")}>
        Success
      </Button>
      <Button onClick={() => toast.error("Save failed")}>
        Error
      </Button>
      <Button onClick={() => toast.info("Processing request")}>
        Info
      </Button>
      <Button onClick={() => toast.warning("Unsaved changes")}>
        Warning
      </Button>
    </>
  );
}

export function App() {
  return (
    <ToastProvider position="top-right">
      <NotificationButtons />
    </ToastProvider>
  );
}
```

## Updating

```bash
npm update @oneshot-software/ui
```

Or with pnpm:

```bash
pnpm update @oneshot-software/ui
```

## Development

OneShot UI is maintained within the OneShot Software pnpm monorepo.

```bash
pnpm install
pnpm --filter @oneshot-software/ui build
```

## License

See the license information distributed with the package or provided in its source repository.

## Author

Developed and maintained by **Mike Brewer / OneShot Software**.

- [npm package](https://www.npmjs.com/package/@oneshot-software/ui)
- [GitHub profile](https://github.com/mike-brewer)
