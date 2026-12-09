import {
  useState,
  type ReactNode,
} from 'react';

import {
  Button,
  Checkbox,
  Dialog,
  Field,
  Menu,
  Panel,
  Select,
  Separator,
  Tooltip,
} from '../../src';

import type {
  MenuItem,
  MenuPlacement,
} from '../../src';

import {
  DemoSection,
} from './DemoSection';

// --------------------------------------------------
// Icons
// --------------------------------------------------

type IconName =
  | 'new'
  | 'folder'
  | 'save'
  | 'export'
  | 'copy'
  | 'paste'
  | 'delete'
  | 'grid'
  | 'settings'
  | 'file';

function DemoIcon({
  name,
}: {
  name: IconName;
}) {
  const paths: Record<
    IconName,
    ReactNode
  > = {
    new: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M12 11v6M9 14h6" />
      </>
    ),

    folder: (
      <>
        <path d="M3 7V5h6l2 2h10v13H3Z" />
        <path d="M3 10h18" />
      </>
    ),

    save: (
      <>
        <path d="M4 3h13l3 3v15H4Z" />
        <path d="M8 3v7h8V3M8 21v-7h8v7" />
      </>
    ),

    export: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M4 16v5h16v-5" />
      </>
    ),

    copy: (
      <>
        <rect
          x="8"
          y="8"
          width="12"
          height="12"
          rx="2"
        />
        <path d="M16 8V4H4v12h4" />
      </>
    ),

    paste: (
      <>
        <rect
          x="8"
          y="2"
          width="8"
          height="4"
          rx="1"
        />
        <path d="M8 4H5v18h14V4h-3" />
        <path d="M9 12h6M9 16h6" />
      </>
    ),

    delete: (
      <>
        <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15" />
        <path d="M10 10v7M14 10v7" />
      </>
    ),

    grid: (
      <>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="2"
        />
        <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
      </>
    ),

    settings: (
      <>
        <circle
          cx="12"
          cy="12"
          r="3"
        />
        <path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M5 19l3-3M16 8l3-3" />
      </>
    ),

    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}

// --------------------------------------------------
// Configuration
// --------------------------------------------------

const placements: MenuPlacement[] = [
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

const placementOptions =
  placements.map((placement) => ({
    value: placement,

    label: placement,
  }));

// --------------------------------------------------
// Menu demo
// --------------------------------------------------

export function MenuDemo() {
  // ----------------------------------------------
  // Demo state
  // ----------------------------------------------

  const [lastAction, setLastAction] =
    useState('No action selected');

  const [actionCount, setActionCount] =
    useState(0);

  const [showGrid, setShowGrid] =
    useState(true);

  const [showRulers, setShowRulers] =
    useState(false);

  const [snapToGrid, setSnapToGrid] =
    useState(true);

  const [controlledOpen, setControlledOpen] =
    useState(false);

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const [placement, setPlacement] =
    useState<MenuPlacement>(
      'bottom-start',
    );

  const [disabled, setDisabled] =
    useState(false);

  const [showChevron, setShowChevron] =
    useState(true);

  const [dynamicCount, setDynamicCount] =
    useState(3);

  const [dynamicDisabled, setDynamicDisabled] =
    useState(false);

  // ----------------------------------------------
  // Actions
  // ----------------------------------------------

  function recordAction(
    action: string,
  ) {
    setLastAction(action);

    setActionCount(
      (previous) => previous + 1,
    );
  }

  // ----------------------------------------------
  // Standard menu items
  // ----------------------------------------------

  const fileItems: MenuItem[] = [
    {
      type: 'label',

      label: 'Project',
    },

    {
      id: 'new',

      label: 'New project',

      icon: <DemoIcon name="new" />,

      shortcut: 'Ctrl+N',

      onSelect: () => {
        recordAction('New project');
      },
    },

    {
      id: 'open',

      label: 'Open project',

      icon: <DemoIcon name="folder" />,

      shortcut: 'Ctrl+O',

      onSelect: () => {
        recordAction('Open project');
      },
    },

    {
      id: 'save',

      label: 'Save project',

      icon: <DemoIcon name="save" />,

      shortcut: 'Ctrl+S',

      onSelect: () => {
        recordAction('Save project');
      },
    },

    {
      id: 'save-as',

      label: 'Save project as...',

      icon: <DemoIcon name="save" />,

      shortcut: 'Ctrl+Shift+S',

      onSelect: () => {
        recordAction('Save project as');
      },
    },

    {
      type: 'separator',
    },

    {
      id: 'export',

      label: 'Export project',

      icon: <DemoIcon name="export" />,

      shortcut: 'Ctrl+E',

      onSelect: () => {
        recordAction('Export project');
      },
    },

    {
      id: 'cloud-sync',

      label: 'Cloud synchronization',

      disabled: true,
    },

    {
      type: 'separator',
    },

    {
      id: 'delete',

      label: 'Delete project',

      icon: <DemoIcon name="delete" />,

      danger: true,

      onSelect: () => {
        recordAction('Delete project');
      },
    },
  ];

  // ----------------------------------------------
  // Checkable menu items
  // ----------------------------------------------

  const viewItems: MenuItem[] = [
    {
      type: 'label',

      label: 'Display settings',
    },

    {
      id: 'show-grid',

      label: 'Show grid',

      icon: <DemoIcon name="grid" />,

      checked: showGrid,

      closeOnSelect: false,

      onSelect: () => {
        setShowGrid(
          (previous) => !previous,
        );

        recordAction('Toggled grid');
      },
    },

    {
      id: 'show-rulers',

      label: 'Show rulers',

      checked: showRulers,

      closeOnSelect: false,

      onSelect: () => {
        setShowRulers(
          (previous) => !previous,
        );

        recordAction('Toggled rulers');
      },
    },

    {
      type: 'separator',
    },

    {
      id: 'snap-to-grid',

      label: 'Snap to grid',

      checked: snapToGrid,

      closeOnSelect: false,

      onSelect: () => {
        setSnapToGrid(
          (previous) => !previous,
        );

        recordAction('Toggled snapping');
      },
    },

    {
      type: 'separator',
    },

    {
      id: 'reset',

      label: 'Reset view settings',

      onSelect: () => {
        setShowGrid(true);

        setShowRulers(false);

        setSnapToGrid(true);

        recordAction(
          'Reset view settings',
        );
      },
    },
  ];

  // ----------------------------------------------
  // Context menu items
  // ----------------------------------------------

  const contextItems: MenuItem[] = [
    {
      id: 'copy',

      label: 'Copy',

      icon: <DemoIcon name="copy" />,

      shortcut: 'Ctrl+C',

      onSelect: () => {
        recordAction('Copy');
      },
    },

    {
      id: 'paste',

      label: 'Paste',

      icon: <DemoIcon name="paste" />,

      shortcut: 'Ctrl+V',

      onSelect: () => {
        recordAction('Paste');
      },
    },

    {
      id: 'duplicate',

      label: 'Duplicate',

      shortcut: 'Ctrl+D',

      onSelect: () => {
        recordAction('Duplicate');
      },
    },

    {
      type: 'separator',
    },

    {
      id: 'properties',

      label: 'Properties',

      icon: <DemoIcon name="settings" />,

      onSelect: () => {
        recordAction('Properties');
      },
    },

    {
      id: 'delete',

      label: 'Delete',

      icon: <DemoIcon name="delete" />,

      danger: true,

      onSelect: () => {
        recordAction('Delete');
      },
    },
  ];

  // ----------------------------------------------
  // Long menu
  // ----------------------------------------------

  const longItems: MenuItem[] = [
    {
      type: 'label',

      label: 'Recent files',
    },

    ...Array.from(
      { length: 40 },

      (_, index): MenuItem => ({
        id: `file-${index + 1}`,

        label: `Project ${String(
          index + 1,
        ).padStart(2, '0')}`,

        icon: <DemoIcon name="file" />,

        disabled:
          index % 9 === 8,

        onSelect: () => {
          recordAction(
            `Opened project ${index + 1}`,
          );
        },
      }),
    ),
  ];

  // ----------------------------------------------
  // Nested Tooltip menu
  // ----------------------------------------------

  const nestedItems: MenuItem[] = [
    {
      type: 'label',

      label: 'Export options',
    },

    {
      id: 'export-image',

      label: (
        <Tooltip
          content="Exports the project as a raster image."
          placement="right"
          delay={200}
        >
          <span>Export image</span>
        </Tooltip>
      ),

      textValue: 'Export image',

      icon: <DemoIcon name="export" />,

      onSelect: () => {
        recordAction('Export image');
      },
    },

    {
      id: 'export-document',

      label: (
        <Tooltip
          content="Exports the project as a document."
          placement="right"
          delay={200}
        >
          <span>Export document</span>
        </Tooltip>
      ),

      textValue: 'Export document',

      icon: <DemoIcon name="file" />,

      onSelect: () => {
        recordAction('Export document');
      },
    },
  ];

  // ----------------------------------------------
  // Dynamic menu
  // ----------------------------------------------

  const dynamicItems: MenuItem[] = [
    {
      id: 'add',

      label: 'Add another item',

      closeOnSelect: false,

      disabled: dynamicCount >= 8,

      onSelect: () => {
        setDynamicCount(
          (previous) => previous + 1,
        );

        recordAction('Added menu item');
      },
    },

    {
      id: 'remove',

      label: 'Remove last item',

      closeOnSelect: false,

      disabled: dynamicCount <= 0,

      onSelect: () => {
        setDynamicCount(
          (previous) =>
            Math.max(0, previous - 1),
        );

        recordAction('Removed menu item');
      },
    },

    {
      id: 'toggle-disabled',

      label: 'Disable generated items',

      checked: dynamicDisabled,

      closeOnSelect: false,

      onSelect: () => {
        setDynamicDisabled(
          (previous) => !previous,
        );

        recordAction(
          'Toggled generated items',
        );
      },
    },

    {
      type: 'separator',
    },

    ...Array.from(
      { length: dynamicCount },

      (_, index): MenuItem => ({
        id: `generated-${index}`,

        label: `Generated item ${index + 1}`,

        disabled: dynamicDisabled,

        onSelect: () => {
          recordAction(
            `Generated item ${index + 1}`,
          );
        },
      }),
    ),
  ];

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <DemoSection
      title="Menu"
      description="Managed dropdown and context menus with shared positioning, keyboard navigation, typeahead, checked states, and dismissal."
    >
      {/* Standard dropdown */}

      <section>
        <h3>Standard Dropdown Menus</h3>

        <div className="playground__row">
          <Menu
            trigger="File"
            ariaLabel="File actions"
            items={fileItems}
          />

          <Menu
            trigger="Edit"
            ariaLabel="Edit actions"
            items={contextItems}
            variant="outline"
          />

          <Menu
            trigger="Settings"
            ariaLabel="View settings"
            items={viewItems}
            variant="ghost"
          />

          <Menu
            trigger="Disabled"
            items={fileItems}
            disabled
          />
        </div>

        <span className="playground__muted">
          Try ArrowUp, ArrowDown, Home,
          End, Enter, Space, Escape,
          and typeahead.
        </span>

        <span className="playground__muted">
          Type S repeatedly to cycle between
          Save project and Save project as.
        </span>
      </section>

      {/* Checkable actions */}

      <section>
        <h3>Checkable Items</h3>

        <Menu
          trigger="View"
          ariaLabel="View settings"
          items={viewItems}
        />

        <Panel
          variant="outline"
          padding="sm"
          contentStyle={{
            display: 'flex',

            flexDirection: 'column',

            gap: 8,
          }}
        >
          <div>
            Show grid:{' '}
            <strong>
              {showGrid ? 'On' : 'Off'}
            </strong>
          </div>

          <div>
            Show rulers:{' '}
            <strong>
              {showRulers ? 'On' : 'Off'}
            </strong>
          </div>

          <div>
            Snap to grid:{' '}
            <strong>
              {snapToGrid ? 'On' : 'Off'}
            </strong>
          </div>
        </Panel>

        <span className="playground__muted">
          Checked items remain open after
          activation because they use
          closeOnSelect: false.
        </span>
      </section>

      {/* Size variants */}

      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <Menu
            trigger="Small"
            ariaLabel="Small menu"
            items={fileItems}
            size="sm"
          />

          <Menu
            trigger="Medium"
            ariaLabel="Medium menu"
            items={fileItems}
            size="md"
          />

          <Menu
            trigger="Large"
            ariaLabel="Large menu"
            items={fileItems}
            size="lg"
          />
        </div>
      </section>

      {/* Configurable positioning */}

      <section>
        <h3>Placement and Configuration</h3>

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
              onValueChange={(value) => {
                setPlacement(
                  value as MenuPlacement,
                );
              }}
              fullWidth
            />
          </Field>

          <Checkbox
            label="Disable menu"
            checked={disabled}
            onCheckedChange={setDisabled}
          />

          <Checkbox
            label="Show chevron"
            checked={showChevron}
            onCheckedChange={setShowChevron}
          />

          <div
            style={{
              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',

              minHeight: 120,
            }}
          >
            <Menu
              trigger="Positioned menu"
              items={fileItems}
              placement={placement}
              disabled={disabled}
              showChevron={showChevron}
            />
          </div>
        </Panel>
      </section>

      {/* Controlled state */}

      <section>
        <h3>Controlled Menu</h3>

        <div className="playground__row">
          <Menu
            trigger="Controlled"
            ariaLabel="Controlled menu"
            items={fileItems}
            open={controlledOpen}
            onOpenChange={setControlledOpen}
          />

          <Button
            variant="outline"
            onClick={() => {
              setControlledOpen(true);
            }}
          >
            Open programmatically
          </Button>
        </div>

        <span className="playground__muted">
          Controlled state:{' '}
          {controlledOpen
            ? 'Open'
            : 'Closed'}
        </span>
      </section>

      {/* Context menu */}

      <section>
        <h3>Context Menu</h3>

        <Menu
          mode="context"
          ariaLabel="Project canvas actions"
          items={contextItems}
          trigger={
            <span
              style={{
                display: 'flex',

                flexDirection: 'column',

                alignItems: 'center',

                justifyContent: 'center',

                gap: 8,

                minHeight: 160,

                padding: 24,

                background:
                  'var(--os-surface)',

                border:
                  '1px dashed var(--os-border-hover)',

                borderRadius:
                  'var(--os-radius-md)',

                color:
                  'var(--os-text-secondary)',

                cursor: 'context-menu',
              }}
            >
              <strong>
                Project canvas
              </strong>

              Right-click anywhere in this area.

              <span
                className="playground__muted"
              >
                Or focus this region and
                press Shift+F10.
              </span>
            </span>
          }
        />
      </section>

      {/* Long list */}

      <section>
        <h3>Long Scrollable Menu</h3>

        <Menu
          trigger="Recent projects"
          ariaLabel="Recent projects"
          items={longItems}
          minWidth={220}
          maxWidth={280}
        />

        <span className="playground__muted">
          Contains 40 items. Use Home and End,
          arrow keys, and typeahead to test
          automatic scrolling.
        </span>
      </section>

      {/* Dynamic items */}

      <section>
        <h3>Dynamic Menu Items</h3>

        <Menu
          trigger="Dynamic items"
          items={dynamicItems}
          minWidth={240}
          maxWidth={320}
        />

        <span className="playground__muted">
          Generated items: {dynamicCount}.
          Add or remove items without
          closing the menu.
        </span>
      </section>

      {/* Nested Tooltip */}

      <section>
        <h3>Menu with Nested Tooltip</h3>

        <Menu
          trigger="Export options"
          ariaLabel="Export options"
          items={nestedItems}
        />

        <span className="playground__muted">
          Hover directly over an item label.
          The first Escape should close the
          Tooltip. The second should close
          the Menu.
        </span>
      </section>

      {/* Native Dialog */}

      <section>
        <h3>Menu Inside Dialog</h3>

        <Button
          variant="secondary"
          onClick={() => {
            setDialogOpen(true);
          }}
        >
          Open dialog
        </Button>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Menu portal test"
          description="Verify that menus render inside the native Dialog top layer."
          size="md"
          footer={
            <Button
              onClick={() => {
                setDialogOpen(false);
              }}
            >
              Close dialog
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
                trigger="File"
                items={fileItems}
              />

              <Menu
                trigger="View"
                items={viewItems}
              />

              <Menu
                trigger="Export"
                items={nestedItems}
              />
            </div>

            <Menu
              mode="context"
              ariaLabel="Dialog context actions"
              items={contextItems}
              trigger={
                <span
                  style={{
                    display: 'block',

                    padding: 24,

                    border:
                      '1px dashed var(--os-border)',

                    borderRadius:
                      'var(--os-radius-md)',

                    cursor: 'context-menu',
                  }}
                >
                  Right-click inside Dialog.
                </span>
              }
            />
          </div>
        </Dialog>
      </section>

      {/* Debugging status */}

      <section>
        <h3>Action Status</h3>

        <Panel
          variant="outline"
          padding="sm"
          contentStyle={{
            display: 'flex',

            flexDirection: 'column',

            gap: 8,
          }}
        >
          <div>
            Last action:{' '}
            <strong>
              {lastAction}
            </strong>
          </div>

          <div>
            Total actions:{' '}
            <strong>
              {actionCount}
            </strong>
          </div>

          <Separator />

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setLastAction(
                'No action selected',
              );

              setActionCount(0);
            }}
          >
            Reset status
          </Button>
        </Panel>
      </section>
    </DemoSection>
  );
}