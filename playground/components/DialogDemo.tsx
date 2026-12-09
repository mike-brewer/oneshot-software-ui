import {
  useState,
  type CSSProperties,
} from 'react';

import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Menu,
  Panel,
  Select,
  TextInput,
  TextArea,
  Separator,
  Switch,
  Tooltip,
  ToastProvider,
  useToast,
} from '../../src';

import type {
  DialogSize,
  MenuItem,
} from '../../src';

import { DemoSection } from './DemoSection';

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const sizeOptions = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
  { value: 'xl', label: 'Extra large' },
  { value: 'full', label: 'Full screen' },
];

// --------------------------------------------------
// Basic Dialog
// --------------------------------------------------

function BasicDialogExample() {
  const [open, setOpen] = useState(false);

  const [size, setSize] =
    useState<DialogSize>('md');

  const [closeOnEscape, setCloseOnEscape] =
    useState(true);

  const [closeOnBackdrop, setCloseOnBackdrop] =
    useState(true);

  const [showCloseButton, setShowCloseButton] =
    useState(true);

  const [headerDivider, setHeaderDivider] =
    useState(true);

  const [footerDivider, setFooterDivider] =
    useState(true);

  return (
    <section>
      <h3>Basic Dialog and Configuration</h3>

      <Panel
        variant="outline"
        contentStyle={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        <Field label="Dialog size">
          <Select
            options={sizeOptions}
            value={size}
            onValueChange={(value) =>
              setSize(value as DialogSize)
            }
            fullWidth
          />
        </Field>

        <Checkbox
          label="Close on Escape"
          checked={closeOnEscape}
          onCheckedChange={setCloseOnEscape}
        />

        <Checkbox
          label="Close on backdrop"
          checked={closeOnBackdrop}
          onCheckedChange={setCloseOnBackdrop}
        />

        <Checkbox
          label="Show close button"
          checked={showCloseButton}
          onCheckedChange={setShowCloseButton}
        />

        <Checkbox
          label="Header divider"
          checked={headerDivider}
          onCheckedChange={setHeaderDivider}
        />

        <Checkbox
          label="Footer divider"
          checked={footerDivider}
          onCheckedChange={setFooterDivider}
        />

        <Separator />

        <Button onClick={() => setOpen(true)}>
          Open Dialog
        </Button>
      </Panel>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        size={size}
        title="Configure project"
        description="Manage the settings associated with your project."
        closeOnEscape={closeOnEscape}
        closeOnBackdrop={closeOnBackdrop}
        showCloseButton={showCloseButton}
        headerDivider={headerDivider}
        footerDivider={footerDivider}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              onClick={() => setOpen(false)}
            >
              Save changes
            </Button>
          </>
        }
      >
        <p>
          This Dialog uses the native browser
          top layer and participates in our
          document-scoped overlay manager.
        </p>

        <p>
          Try resizing the window, pressing
          Escape, and clicking the backdrop.
        </p>
      </Dialog>
    </section>
  );
}

// --------------------------------------------------
// Form Dialog
// --------------------------------------------------

function FormDialogExample() {
  const [open, setOpen] = useState(false);

  const [projectName, setProjectName] =
    useState('');

  const [description, setDescription] =
    useState('');

  const [autosave, setAutosave] =
    useState(true);

  return (
    <section>
      <h3>Form and State Preservation</h3>

      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
      >
        Edit project
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Project settings"
        description="Edit your project's basic information."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              form="dialog-demo-project-form"
            >
              Save
            </Button>
          </>
        }
      >
        <form
          id="dialog-demo-project-form"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <Field label="Project name" required>
            <TextInput
              autoFocus
              value={projectName}
              onChange={(event) =>
                setProjectName(event.target.value)
              }
              placeholder="My project"
              fullWidth
            />
          </Field>

          <Field label="Description">
            <TextArea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Project description..."
              rows={4}
              fullWidth
            />
          </Field>

          <Switch
            label="Enable automatic saving"
            checked={autosave}
            onCheckedChange={setAutosave}
          />
        </form>
      </Dialog>

      <span className="playground__muted">
        Enter some values, close the Dialog,
        and reopen it. The form values should
        remain intact.
      </span>
    </section>
  );
}

// --------------------------------------------------
// Scrollable Dialog
// --------------------------------------------------

function ScrollableDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h3>Scrollable Content</h3>

      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
      >
        Open long Dialog
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Application preferences"
        description="The header and footer should remain stationary."
        size="lg"
        footer={
          <Button onClick={() => setOpen(false)}>
            Done
          </Button>
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {Array.from({ length: 25 }, (_, index) => (
            <Panel
              key={index}
              variant="outline"
              padding="sm"
            >
              <strong>
                Preference {index + 1}
              </strong>

              <p>
                Configure an application-specific
                preference.
              </p>

              <Switch
                label="Enabled"
                defaultChecked={index % 2 === 0}
              />
            </Panel>
          ))}
        </div>
      </Dialog>
    </section>
  );
}

// --------------------------------------------------
// Custom section styling
// --------------------------------------------------

function StyledDialogExample() {
  const [open, setOpen] = useState(false);

  return (
    <section>
      <h3>Independent Section Styling</h3>

      <Button
        variant="secondary"
        onClick={() => setOpen(true)}
      >
        Open styled Dialog
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Export project"
        description="Independent header, body and footer styling."
        headerStyle={{
          background: '#292929',
          padding: '20px 24px',
        }}
        contentStyle={{
          background: '#1e1e1e',
          padding: 24,
        }}
        footerStyle={{
          background: '#252525',
          padding: '16px 24px',
        }}
        style={{
          '--os-container-corner-radius':
            '12px',
        } as CSSProperties}
        footer={
          <Button onClick={() => setOpen(false)}>
            Export
          </Button>
        }
      >
        <Field label="Output format">
          <Select
            options={[
              { value: 'png', label: 'PNG Image' },
              { value: 'jpeg', label: 'JPEG Image' },
              { value: 'svg', label: 'SVG Vector' },
            ]}
            defaultValue="png"
            fullWidth
          />
        </Field>
      </Dialog>
    </section>
  );
}

// --------------------------------------------------
// Nested Dialogs and overlays
// --------------------------------------------------

function NestedDialogExample() {
  const [parentOpen, setParentOpen] =
    useState(false);

  const [childOpen, setChildOpen] =
    useState(false);

  const [lastAction, setLastAction] =
    useState('None');

  function closeParent(nextOpen: boolean) {
    if (!nextOpen) {
      setChildOpen(false);
    }

    setParentOpen(nextOpen);
  }

  const menuItems: MenuItem[] = [
    {
      id: 'save',
      label: 'Save project',
      onSelect: () => setLastAction('Saved'),
    },
    {
      id: 'settings',
      label: 'Open nested Dialog',
      onSelect: () => setChildOpen(true),
    },
    { type: 'separator' },
    {
      id: 'export',
      label: (
        <Tooltip
          content="Exports the current project."
          placement="right"
          delay={150}
        >
          <span>Export project</span>
        </Tooltip>
      ),
      textValue: 'Export project',
      onSelect: () => setLastAction('Exported'),
    },
  ];

  return (
    <section>
      <h3>Nested Dialogs and Floating Overlays</h3>

      <Button onClick={() => setParentOpen(true)}>
        Open parent Dialog
      </Button>

      <Dialog
        open={parentOpen}
        onOpenChange={closeParent}
        title="Parent Dialog"
        size="lg"
        description="Test Menu, Tooltip and nested modal dismissal."
        footer={
          <Button onClick={() => closeParent(false)}>
            Close parent
          </Button>
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div className="playground__row">
            <Menu
              trigger="Project actions"
              items={menuItems}
            />

            <Tooltip
              content="Escape should dismiss this tooltip before the Dialog."
            >
              <Button variant="secondary">
                Hover me
              </Button>
            </Tooltip>

            <Button
              variant="outline"
              onClick={() => setChildOpen(true)}
            >
              Open child Dialog
            </Button>
          </div>

          <Panel variant="outline" padding="sm">
            Last action: {lastAction}
          </Panel>

          <Dialog
            open={childOpen}
            onOpenChange={setChildOpen}
            title="Child Dialog"
            size="sm"
            description="Escape should close this modal before its parent."
            footer={
              <Button
                onClick={() => setChildOpen(false)}
              >
                Close child
              </Button>
            }
          >
            <Menu
              trigger="Child actions"
              items={[
                {
                  id: 'first',
                  label: 'First action',
                  onSelect: () =>
                    setLastAction('Child action'),
                },
                {
                  id: 'second',
                  label: 'Second action',
                },
              ]}
            />
          </Dialog>
        </div>
      </Dialog>

      <span className="playground__muted">
        Open the child Dialog, then its Menu.
        Press Escape repeatedly and verify
        that only one dismissal occurs per press.
      </span>
    </section>
  );
}

// --------------------------------------------------
// Scoped theme
// --------------------------------------------------

function ScopedDialogExample() {
  const [open, setOpen] = useState(false);

  const themeStyle = {
    '--os-primary': '#38bdf8',
    '--os-primary-hover': '#7dd3fc',
    '--os-primary-active': '#0ea5e9',
    '--os-focus-color': 'var(--os-primary)',
    '--os-selection-background': 'var(--os-primary)',
  } as CSSProperties;

  return (
    <section>
      <h3>Scoped Theme</h3>

      <div
        data-os-overlay-root
        style={themeStyle}
      >
        <Button onClick={() => setOpen(true)}>
          Open blue-themed Dialog
        </Button>

        <Dialog
          open={open}
          onOpenChange={setOpen}
          title="Scoped product theme"
          footer={
            <Button onClick={() => setOpen(false)}>
              Done
            </Button>
          }
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <Switch
              label="Enabled"
              defaultChecked
            />

            <Checkbox
              label="Include additional resources"
              defaultChecked
            />

            <Menu
              trigger="Actions"
              items={[
                {
                  id: 'checked',
                  label: 'Checked action',
                  checked: true,
                  closeOnSelect: false,
                },
              ]}
            />

            <Tooltip content="Scoped tooltip">
              <Button>Primary action</Button>
            </Tooltip>
          </div>
        </Dialog>
      </div>
    </section>
  );
}

// --------------------------------------------------
// Toast integration
// --------------------------------------------------

function DialogToastExampleContent() {
  const toast = useToast();

  const [open, setOpen] = useState(false);

  const [childOpen, setChildOpen] =
    useState(false);

  function closeParent(nextOpen: boolean) {
    if (!nextOpen) {
      setChildOpen(false);
    }

    setOpen(nextOpen);
  }

  return (
    <section>
      <h3>Dialog and Toast Integration</h3>

      <div className="playground__row">
        <Button
          variant="secondary"
          onClick={() =>
            toast.info('Document-level notification', {
              duration: 10000,
            })
          }
        >
          Show 10-second Toast
        </Button>

        <Button onClick={() => setOpen(true)}>
          Open Dialog
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={closeParent}
        title="Notifications inside Dialog"
        footer={
          <Button onClick={() => closeParent(false)}>
            Close Dialog
          </Button>
        }
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Button
            onClick={() =>
              toast.success('Saved inside Dialog')
            }
          >
            Show success notification
          </Button>

          <Button
            variant="secondary"
            onClick={() =>
              toast.info('Persistent notification', {
                duration: 0,
              })
            }
          >
            Show persistent notification
          </Button>

          <Button
            variant="outline"
            onClick={() => setChildOpen(true)}
          >
            Open nested Dialog
          </Button>

          <Button
            variant="ghost"
            onClick={toast.dismissAll}
          >
            Dismiss all notifications
          </Button>

          <Dialog
            open={childOpen}
            onOpenChange={setChildOpen}
            title="Nested notification scope"
            size="sm"
            footer={
              <Button
                onClick={() => setChildOpen(false)}
              >
                Close nested Dialog
              </Button>
            }
          >
            <Button
              onClick={() =>
                toast.success('Nested Dialog notification')
              }
            >
              Show notification
            </Button>
          </Dialog>
        </div>
      </Dialog>

      <span className="playground__muted">
        Notifications should move into the active
        Dialog and return to the document when it
        closes, without restarting their timers.
      </span>
    </section>
  );
}

// --------------------------------------------------
// Main demo
// --------------------------------------------------

export function DialogDemo() {
  return (
    <DemoSection
      title="Dialog"
      description="Native modal dialogs with managed dismissal, nested overlays, scoped themes and notification integration."
    >
      <BasicDialogExample />

      <FormDialogExample />

      <ScrollableDialogExample />

      <StyledDialogExample />

      <NestedDialogExample />

      <ScopedDialogExample />

      <ToastProvider
        position="bottom-right"
        maxVisible={3}
        pauseOnHover={false}
        pauseOnFocus={false}
      >
        <DialogToastExampleContent />
      </ToastProvider>
    </DemoSection>
  );
}