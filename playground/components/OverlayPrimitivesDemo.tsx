import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

import {
  Button,
  Checkbox,
  Field,
  Panel,
  Select,
  Slider,
  Separator,
} from '../../src';

import {
  FloatingOverlay,
  OverlayList,
  OverlayListItem,
  OverlayListLabel,
  OverlayListSeparator,
  type FloatingOverlayVariant,
  type OverlayListItemElement,
} from '../../src/primitives';

import {
  useKeyboardNavigation,
  useTypeahead,
} from '../../src/hooks';

import type {
  ComponentSize,
  FloatingPlacement,
  FloatingPoint,
  NavigationItem,
} from '../../src/types';

import {
  DemoSection,
} from './DemoSection';

// --------------------------------------------------
// Demo icons
// --------------------------------------------------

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
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="2"
      />

      <circle
        cx="8.5"
        cy="8.5"
        r="1.5"
      />

      <path d="m21 15-5-5L5 21" />
    </svg>
  );
}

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

function ChevronDownIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m4 6 4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// --------------------------------------------------
// Demo data
// --------------------------------------------------

interface DemoItem
  extends NavigationItem {
  label: string;

  description: string;

  icon: ReactNode;

  group: 'images' | 'documents';

  shortcut?: string;
}

const items: DemoItem[] = [
  {
    id: 'png',

    label: 'PNG Image',

    textValue: 'PNG Image',

    description: 'Lossless compression',

    icon: <ImageIcon />,

    group: 'images',

    shortcut: 'Ctrl+1',
  },

  {
    id: 'jpeg',

    label: 'JPEG Image',

    textValue: 'JPEG Image',

    description: 'Compressed image',

    icon: <ImageIcon />,

    group: 'images',

    shortcut: 'Ctrl+2',
  },

  {
    id: 'webp',

    label: 'WebP Image',

    textValue: 'WebP Image',

    description: 'Modern web image format',

    icon: <ImageIcon />,

    group: 'images',
  },

  {
    id: 'svg',

    label: 'SVG Vector',

    textValue: 'SVG Vector',

    description: 'Scalable vector graphics',

    icon: <ImageIcon />,

    group: 'images',
  },

  {
    id: 'tiff',

    label: 'TIFF Image',

    textValue: 'TIFF Image',

    description: 'High-quality raster image',

    icon: <ImageIcon />,

    group: 'images',
  },

  {
    id: 'bmp',

    label: 'Bitmap Image',

    textValue: 'Bitmap Image',

    description: 'Currently unavailable',

    icon: <ImageIcon />,

    group: 'images',

    disabled: true,
  },

  {
    id: 'gif',

    label: 'GIF Image',

    textValue: 'GIF Image',

    description: 'Animated image format',

    icon: <ImageIcon />,

    group: 'images',
  },

  {
    id: 'pdf',

    label: 'PDF Document',

    textValue: 'PDF Document',

    description: 'Portable document format',

    icon: <FileIcon />,

    group: 'documents',
  },

  {
    id: 'psd',

    label: 'PSD Document',

    textValue: 'PSD Document',

    description: 'Photoshop document',

    icon: <FileIcon />,

    group: 'documents',
  },

  {
    id: 'txt',

    label: 'Plain Text',

    textValue: 'Plain Text',

    description: 'Unformatted text',

    icon: <FileIcon />,

    group: 'documents',
  },

  {
    id: 'json',

    label: 'JSON Document',

    textValue: 'JSON Document',

    description: 'Structured data',

    icon: <FileIcon />,

    group: 'documents',
  },

  {
    id: 'xml',

    label: 'XML Document',

    textValue: 'XML Document',

    description: 'Structured markup',

    icon: <FileIcon />,

    group: 'documents',
  },
];

const placements: FloatingPlacement[] = [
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
  placements.map((value) => ({
    value,

    label: value,
  }));

const variantOptions = [
  {
    value: 'default',
    label: 'Default',
  },
  {
    value: 'menu',
    label: 'Menu',
  },
  {
    value: 'select',
    label: 'Select',
  },
  {
    value: 'tooltip',
    label: 'Tooltip',
  },
  {
    value: 'popover',
    label: 'Popover',
  },
];

const sizeOptions = [
  {
    value: 'sm',
    label: 'Small',
  },
  {
    value: 'md',
    label: 'Medium',
  },
  {
    value: 'lg',
    label: 'Large',
  },
];

// --------------------------------------------------
// Demo
// --------------------------------------------------

export function OverlayPrimitivesDemo() {
  const overlayId = useId();

  // ----------------------------------------------
  // Overlay state
  // ----------------------------------------------

  const [open, setOpen] =
    useState(false);

  const [ready, setReady] =
    useState(false);

  const [point, setPoint] =
    useState<FloatingPoint | null>(
      null,
    );

  const [selectedId, setSelectedId] =
    useState('png');

  const [lastAction, setLastAction] =
    useState('None');

  // ----------------------------------------------
  // Configuration
  // ----------------------------------------------

  const [placement, setPlacement] =
    useState<FloatingPlacement>(
      'bottom-start',
    );

  const [variant, setVariant] =
    useState<FloatingOverlayVariant>(
      'menu',
    );

  const [size, setSize] =
    useState<ComponentSize>('md');

  const [offset, setOffset] =
    useState(8);

  const [maxHeight, setMaxHeight] =
    useState(280);

  const [maxWidth, setMaxWidth] =
    useState(320);

  const [flip, setFlip] =
    useState(true);

  const [shift, setShift] =
    useState(true);

  const [shiftMainAxis, setShiftMainAxis] =
    useState(false);

  const [constrainSize, setConstrainSize] =
    useState(true);

  const [matchAnchorWidth, setMatchAnchorWidth] =
    useState(false);

  const [showArrow, setShowArrow] =
    useState(false);

  const [scrollable, setScrollable] =
    useState(true);

  const [showDescriptions, setShowDescriptions] =
    useState(true);

  const [showIcons, setShowIcons] =
    useState(true);

  const [showShortcuts, setShowShortcuts] =
    useState(true);

  const [loop, setLoop] =
    useState(true);

  const [outsidePointer, setOutsidePointer] =
    useState(true);

  const [escapeKey, setEscapeKey] =
    useState(true);

  // ----------------------------------------------
  // Refs
  // ----------------------------------------------

  const triggerRef =
    useRef<HTMLButtonElement>(null);

  const overlayRef =
    useRef<HTMLDivElement>(null);

  const itemRefs = useRef(
    new Map<
      string,
      OverlayListItemElement
    >(),
  );

  // ----------------------------------------------
  // Open and close behavior
  // ----------------------------------------------

  function closeOverlay(
    reason: string,

    restoreFocus = false,
  ) {
    setOpen(false);

    setReady(false);

    setLastAction(reason);

    typeahead.clear();

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }

  function openOverlay(
    virtualPoint:
      | FloatingPoint
      | null = null,
  ) {
    setPoint(virtualPoint);

    navigation.setActiveId(
      selectedId,
    );

    typeahead.clear();

    setOpen(true);

    setLastAction(
      virtualPoint
        ? 'Opened at pointer coordinates'
        : 'Opened at anchor',
    );
  }

  function selectItem(id: string) {
    const item =
      items.find(
        (candidate) =>
          candidate.id === id,
      );

    if (
      !item ||
      item.disabled
    ) {
      return;
    }

    setSelectedId(id);

    closeOverlay(
      `Selected ${item.label}`,

      true,
    );
  }

  // ----------------------------------------------
  // Keyboard navigation
  // ----------------------------------------------

  const navigation =
    useKeyboardNavigation({
      items,

      defaultActiveId:
        selectedId,

      orientation:
        'vertical',

      loop,

      onFocusItem: (id) => {
        const element =
          itemRefs.current.get(id);

        element?.focus({
          preventScroll: true,
        });

        element?.scrollIntoView({
          block: 'nearest',

          inline: 'nearest',
        });
      },

      onActivate:
        selectItem,
    });

  // ----------------------------------------------
  // Typeahead
  // ----------------------------------------------

  const typeahead =
    useTypeahead({
      items,

      activeId:
        navigation.activeId,

      enabled: open,

      timeout: 500,

      onMatch: (id) => {
        navigation.setActiveId(
          id,

          { focus: true },
        );
      },
    });

  function handleKeyDown(
    event: KeyboardEvent<HTMLElement>,
  ) {
    if (event.key === 'Tab') {
      // Return focus to the trigger before
      // native Tab navigation continues.

      closeOverlay(
        'Dismissed with Tab',

        true,
      );

      return;
    }

    if (
      typeahead.handleKeyDown(event)
    ) {
      return;
    }

    if (
      navigation.handleKeyDown(event)
    ) {
      typeahead.clear();
    }
  }

  // ----------------------------------------------
  // Item renderer
  // ----------------------------------------------

  function renderItem(
    item: DemoItem,
  ) {
    return (
      <OverlayListItem
        key={item.id}
        ref={(element) => {
          if (element) {
            itemRefs.current.set(
              item.id,

              element,
            );
          } else {
            itemRefs.current.delete(
              item.id,
            );
          }
        }}
        as="button"
        role="menuitemradio"
        aria-checked={
          selectedId === item.id
        }
        label={item.label}
        description={
          showDescriptions
            ? item.description
            : undefined
        }
        icon={
          showIcons
            ? item.icon
            : undefined
        }
        shortcut={
          showShortcuts
            ? item.shortcut
            : undefined
        }
        active={
          navigation.isActive(
            item.id,
          )
        }
        selected={
          selectedId === item.id
        }
        disabled={
          item.disabled
        }
        reserveIconSpace={
          showIcons
        }
        reserveCheckSpace
        tabIndex={-1}
        onFocus={() => {
          navigation.setActiveId(
            item.id,
          );
        }}
        onPointerMove={() => {
          if (!item.disabled) {
            navigation.setActiveId(
              item.id,

              { focus: true },
            );
          }
        }}
        onActivate={() => {
          selectItem(item.id);
        }}
      />
    );
  }

  const selectedItem =
    items.find(
      (item) =>
        item.id === selectedId,
    );

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <DemoSection
      title="Overlay Primitives"
      description="Internal positioning, portal, list, navigation and dismissal infrastructure."
    >
      {/* Configuration */}

      <section>
        <h3>Overlay Configuration</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',

            flexDirection: 'column',

            gap: 16,
          }}
        >
          <Field label="Placement">
            <Select
              fullWidth
              options={
                placementOptions
              }
              value={placement}
              onValueChange={(value) =>
                setPlacement(
                  value as FloatingPlacement,
                )
              }
            />
          </Field>

          <Field label="Overlay variant">
            <Select
              fullWidth
              options={
                variantOptions
              }
              value={variant}
              onValueChange={(value) =>
                setVariant(
                  value as FloatingOverlayVariant,
                )
              }
            />
          </Field>

          <Field label="List size">
            <Select
              fullWidth
              options={sizeOptions}
              value={size}
              onValueChange={(value) =>
                setSize(
                  value as ComponentSize,
                )
              }
            />
          </Field>

          <Slider
            label="Anchor offset"
            min={0}
            max={32}
            step={1}
            value={offset}
            onValueChange={setOffset}
            formatValue={(value) =>
              `${value}px`
            }
            showValue
            fullWidth
          />

          <Slider
            label="Maximum overlay height"
            min={100}
            max={600}
            step={20}
            value={maxHeight}
            onValueChange={setMaxHeight}
            formatValue={(value) =>
              `${value}px`
            }
            showValue
            fullWidth
          />

          <Slider
            label="Maximum overlay width"
            min={180}
            max={500}
            step={20}
            value={maxWidth}
            onValueChange={setMaxWidth}
            formatValue={(value) =>
              `${value}px`
            }
            showValue
            fullWidth
          />

          <Separator label="Positioning" />

          <Checkbox
            label="Automatic flipping"
            checked={flip}
            onCheckedChange={setFlip}
          />

          <Checkbox
            label="Cross-axis shifting"
            checked={shift}
            onCheckedChange={setShift}
          />

          <Checkbox
            label="Main-axis shifting"
            checked={shiftMainAxis}
            onCheckedChange={
              setShiftMainAxis
            }
          />

          <Checkbox
            label="Constrain size"
            checked={constrainSize}
            onCheckedChange={
              setConstrainSize
            }
          />

          <Checkbox
            label="Match anchor width"
            checked={matchAnchorWidth}
            onCheckedChange={
              setMatchAnchorWidth
            }
          />

          <Checkbox
            label="Show arrow"
            checked={showArrow}
            onCheckedChange={
              setShowArrow
            }
          />

          <Checkbox
            label="Scrollable content"
            checked={scrollable}
            onCheckedChange={
              setScrollable
            }
          />

          <Separator label="List appearance" />

          <Checkbox
            label="Show descriptions"
            checked={showDescriptions}
            onCheckedChange={
              setShowDescriptions
            }
          />

          <Checkbox
            label="Show icons"
            checked={showIcons}
            onCheckedChange={
              setShowIcons
            }
          />

          <Checkbox
            label="Show shortcuts"
            checked={showShortcuts}
            onCheckedChange={
              setShowShortcuts
            }
          />

          <Separator label="Interaction" />

          <Checkbox
            label="Wrap keyboard navigation"
            checked={loop}
            onCheckedChange={setLoop}
          />

          <Checkbox
            label="Dismiss on outside pointer"
            checked={outsidePointer}
            onCheckedChange={
              setOutsidePointer
            }
          />

          <Checkbox
            label="Dismiss on Escape"
            checked={escapeKey}
            onCheckedChange={
              setEscapeKey
            }
          />
        </Panel>
      </section>

      {/* Interactive test area */}

      <section>
        <h3>Floating Overlay Test</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',

            flexDirection: 'column',

            gap: 16,
          }}
        >
          <div
            className="playground__row"
          >
            <Button
              ref={triggerRef}
              variant="secondary"
              rightIcon={
                <ChevronDownIcon />
              }
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={
                open
                  ? overlayId
                  : undefined
              }
              style={{
                minWidth: 220,
              }}
              onClick={() => {
                if (open) {
                  closeOverlay(
                    'Closed with trigger',

                    true,
                  );
                } else {
                  openOverlay();
                }
              }}
            >
              {selectedItem?.label ??
                'Choose a format'}
            </Button>

            <Button
              variant="outline"
              onClick={() =>
                closeOverlay(
                  'Closed programmatically',
                )
              }
              disabled={!open}
            >
              Close
            </Button>
          </div>

          <div
            style={{
              display: 'flex',

              alignItems: 'center',

              justifyContent: 'center',

              minHeight: 140,

              padding: 16,

              border:
                '1px dashed var(--os-border-hover)',

              borderRadius:
                'var(--os-radius-md)',

              color:
                'var(--os-text-secondary)',

              cursor: 'context-menu',
            }}
            onContextMenu={(event) => {
              event.preventDefault();

              openOverlay({
                x: event.clientX,

                y: event.clientY,
              });
            }}
          >
            Right-click anywhere in this
            area to test virtual positioning.
          </div>

          <span className="playground__muted">
            Use ArrowUp, ArrowDown,
            Home, End, Enter, Space,
            Escape, or type an item label.
          </span>

          <span className="playground__muted">
            Try typing P repeatedly to
            cycle through matching items.
          </span>

          <FloatingOverlay
            ref={overlayRef}
            id={overlayId}
            role="menu"
            aria-label="Output formats"
            open={open}
            anchorRef={triggerRef}
            point={point}
            variant={variant}
            placement={placement}
            offset={offset}
            flip={flip}
            shift={shift}
            shiftMainAxis={
              shiftMainAxis
            }
            constrainSize={
              constrainSize
            }
            matchAnchorWidth={
              matchAnchorWidth
            }
            minWidth={
              matchAnchorWidth
                ? undefined
                : 180
            }
            maxWidth={maxWidth}
            maxHeight={maxHeight}
            scrollable={scrollable}
            showArrow={showArrow}
            outsidePointer={
              outsidePointer
            }
            escapeKey={escapeKey}
            dismissWhenAnchorHidden
            onAnchorHidden={() => {
              closeOverlay(
                'Anchor became hidden',
              );
            }}
            onDismiss={({ reason }) => {
              closeOverlay(
                `Dismissed: ${reason}`,

                reason === 'escape',
              );
            }}
            onKeyDown={handleKeyDown}
            onReadyChange={(isReady) => {
              setReady(isReady);

              if (!isReady) {
                return;
              }

              const id =
                navigation.activeId;

              if (id !== null) {
                const element =
                  itemRefs.current.get(
                    id,
                  );

                element?.focus({
                  preventScroll: true,
                });

                element?.scrollIntoView({
                  block: 'nearest',

                  inline: 'nearest',
                });
              }
            }}
          >
            <OverlayList size={size}>
              <OverlayListLabel
                aria-hidden="true"
              >
                Image formats
              </OverlayListLabel>

              {items
                .filter(
                  (item) =>
                    item.group ===
                    'images',
                )
                .map(renderItem)}

              <OverlayListSeparator
                decorative={false}
              />

              <OverlayListLabel
                aria-hidden="true"
              >
                Document formats
              </OverlayListLabel>

              {items
                .filter(
                  (item) =>
                    item.group ===
                    'documents',
                )
                .map(renderItem)}
            </OverlayList>
          </FloatingOverlay>
        </Panel>
      </section>

      {/* Static list demonstration */}

      <section>
        <h3>Overlay List States</h3>

        <Panel
          variant="outline"
          padding="sm"
        >
          <OverlayList size={size}>
            <OverlayListLabel>
              Interaction states
            </OverlayListLabel>

            <OverlayListItem
              label="Default item"
              icon={<FileIcon />}
              reserveCheckSpace
            />

            <OverlayListItem
              label="Active item"
              description="Currently navigated to"
              icon={<FileIcon />}
              active
              reserveCheckSpace
            />

            <OverlayListItem
              label="Selected item"
              description="Current committed value"
              icon={<ImageIcon />}
              selected
            />

            <OverlayListItem
              label="Active and selected"
              icon={<ImageIcon />}
              active
              selected
            />

            <OverlayListItem
              label="Item with shortcut"
              icon={<FileIcon />}
              shortcut="Ctrl+S"
              reserveCheckSpace
            />

            <OverlayListItem
              label="Disabled item"
              description="Cannot be activated"
              icon={<FileIcon />}
              disabled
              reserveCheckSpace
            />

            <OverlayListSeparator />

            <OverlayListItem
              label="Destructive action"
              icon={<FileIcon />}
              danger
              reserveCheckSpace
            />
          </OverlayList>
        </Panel>
      </section>

      {/* Debug status */}

      <section>
        <h3>Overlay Status</h3>

        <Panel
          variant="outline"
          padding="sm"
          contentStyle={{
            display: 'flex',

            flexDirection: 'column',

            gap: 8,
          }}
        >
          <span>
            Open:{' '}
            <strong>
              {open ? 'Yes' : 'No'}
            </strong>
          </span>

          <span>
            Ready:{' '}
            <strong>
              {ready ? 'Yes' : 'No'}
            </strong>
          </span>

          <span>
            Anchor type:{' '}
            <strong>
              {point
                ? 'Virtual point'
                : 'DOM element'}
            </strong>
          </span>

          <span>
            Selected item:{' '}
            <strong>
              {selectedId}
            </strong>
          </span>

          <span>
            Active item:{' '}
            <strong>
              {navigation.activeId ??
                'None'}
            </strong>
          </span>

          <Separator />

          <span>
            Last action:{' '}
            <strong>
              {lastAction}
            </strong>
          </span>
        </Panel>
      </section>
    </DemoSection>
  );
}