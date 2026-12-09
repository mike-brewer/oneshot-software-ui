import {
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import {
  Button,
  Checkbox,
  Panel,
  Separator,
} from '../../src';

import {
  FloatingOverlay,
} from '../../src/primitives';

import type {
  DismissDetails,
} from '../../src/hooks/useDismiss';

import {
  DemoSection,
} from './DemoSection';

export function NestedOverlayDemo() {
  const [
    parentOpen,
    setParentOpen,
  ] = useState(false);

  const [
    childOpen,
    setChildOpen,
  ] = useState(false);

  const [
    tooltipOpen,
    setTooltipOpen,
  ] = useState(false);

  const [
    scopedTheme,
    setScopedTheme,
  ] = useState(false);

  const [
    childOutsidePointer,
    setChildOutsidePointer,
  ] = useState(true);

  const [
    childOutsideFocus,
    setChildOutsideFocus,
  ] = useState(false);

  const [
    lastAction,
    setLastAction,
  ] = useState('None');

  // ----------------------------------------------
  // Refs
  // ----------------------------------------------

  const parentTriggerRef =
    useRef<HTMLButtonElement>(null);

  const childTriggerRef =
    useRef<HTMLButtonElement>(null);

  const tooltipTriggerRef =
    useRef<HTMLButtonElement>(null);

  // ----------------------------------------------
  // Closing behavior
  // ----------------------------------------------

  function closeTooltip(
    reason: string,
    restoreFocus = false,
  ) {
    setTooltipOpen(false);

    setLastAction(
      `Tooltip: ${reason}`,
    );

    if (restoreFocus) {
      tooltipTriggerRef.current?.focus();
    }
  }

  function closeChild(
    reason: string,
    restoreFocus = false,
  ) {
    setTooltipOpen(false);
    setChildOpen(false);

    setLastAction(
      `Child overlay: ${reason}`,
    );

    if (restoreFocus) {
      childTriggerRef.current?.focus();
    }
  }

  function closeParent(
    reason: string,
    restoreFocus = false,
  ) {
    setTooltipOpen(false);
    setChildOpen(false);
    setParentOpen(false);

    setLastAction(
      `Parent overlay: ${reason}`,
    );

    if (restoreFocus) {
      parentTriggerRef.current?.focus();
    }
  }

  // ----------------------------------------------
  // Dismissal handlers
  // ----------------------------------------------

  function handleParentDismiss({
    reason,
  }: DismissDetails) {
    closeParent(
      reason,
      reason === 'escape',
    );
  }

  function handleChildDismiss({
    reason,
  }: DismissDetails) {
    closeChild(
      reason,
      reason === 'escape',
    );
  }

  function handleTooltipDismiss({
    reason,
  }: DismissDetails) {
    closeTooltip(
      reason,
      reason === 'escape',
    );
  }

  // ----------------------------------------------
  // Optional scoped theme
  // ----------------------------------------------

  const themeStyle =
    scopedTheme
      ? ({
          '--os-primary': '#38bdf8',

          '--os-primary-hover': '#7dd3fc',

          '--os-primary-active': '#0ea5e9',

          '--os-primary-text': '#141414',

          '--os-focus-color':
            'var(--os-primary)',

          '--os-selection-background':
            'var(--os-primary)',
        } as CSSProperties)
      : undefined;

  // ----------------------------------------------
  // Render
  // ----------------------------------------------

  return (
    <DemoSection
      title="Nested Overlays"
      description="Document-scoped registration, logical nesting, visual stacking and dismissal arbitration."
    >
      <div
        data-os-overlay-root
        style={themeStyle}
      >
        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <Checkbox
            label="Use scoped blue accent"
            checked={scopedTheme}
            onCheckedChange={setScopedTheme}
          />

          <Checkbox
            label="Child dismisses on outside pointer"
            checked={childOutsidePointer}
            onCheckedChange={
              setChildOutsidePointer
            }
          />

          <Checkbox
            label="Child dismisses on outside focus"
            checked={childOutsideFocus}
            onCheckedChange={
              setChildOutsideFocus
            }
          />

          <Separator />

          <div className="playground__row">
            <Button
              ref={parentTriggerRef}
              aria-expanded={parentOpen}
              onClick={() => {
                if (parentOpen) {
                  closeParent(
                    'Closed with trigger',
                    true,
                  );
                } else {
                  setParentOpen(true);

                  setLastAction(
                    'Parent opened',
                  );
                }
              }}
            >
              Toggle parent overlay
            </Button>
          </div>

          <FloatingOverlay
            open={parentOpen}
            anchorRef={parentTriggerRef}
            variant="popover"
            placement="bottom-start"
            minWidth={240}
            maxWidth={320}
            outsidePointer
            escapeKey
            showArrow
            onDismiss={handleParentDismiss}
          >
            <div
              role="group"
              aria-label="Parent overlay"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <strong>
                Parent overlay
              </strong>

              <span className="playground__muted">
                Layer 1
              </span>

              <Button
                ref={childTriggerRef}
                aria-expanded={childOpen}
                fullWidth
                onClick={() => {
                  if (childOpen) {
                    closeChild(
                      'Closed with trigger',
                      true,
                    );
                  } else {
                    setChildOpen(true);

                    setLastAction(
                      'Child opened',
                    );
                  }
                }}
              >
                Toggle child overlay
              </Button>

              <Button
                variant="secondary"
                fullWidth
                onClick={() => {
                  setLastAction(
                    'Clicked inside parent',
                  );
                }}
              >
                Parent interaction
              </Button>

              <FloatingOverlay
                open={childOpen}
                anchorRef={childTriggerRef}
                variant="popover"
                placement="right-start"
                minWidth={220}
                maxWidth={280}
                outsidePointer={
                  childOutsidePointer
                }
                outsideFocus={
                  childOutsideFocus
                }
                escapeKey
                showArrow
                onDismiss={handleChildDismiss}
              >
                <div
                  role="group"
                  aria-label="Child overlay"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <strong>
                    Child overlay
                  </strong>

                  <span className="playground__muted">
                    Layer 2
                  </span>

                  <Button
                    ref={tooltipTriggerRef}
                    aria-expanded={tooltipOpen}
                    fullWidth
                    onClick={() => {
                      if (tooltipOpen) {
                        closeTooltip(
                          'Closed with trigger',
                        );
                      } else {
                        setTooltipOpen(true);

                        setLastAction(
                          'Tooltip layer opened',
                        );
                      }
                    }}
                  >
                    Toggle tooltip layer
                  </Button>

                  <Button
                    variant="secondary"
                    fullWidth
                    onClick={() => {
                      setLastAction(
                        'Clicked inside child',
                      );
                    }}
                  >
                    Child interaction
                  </Button>

                  <FloatingOverlay
                    open={tooltipOpen}
                    anchorRef={tooltipTriggerRef}
                    variant="tooltip"
                    placement="top"
                    maxWidth={240}
                    showArrow
                    escapeKey
                    outsidePointer={false}
                    outsideFocus={false}
                    style={{
                      pointerEvents: 'none',
                    }}
                    onDismiss={
                      handleTooltipDismiss
                    }
                  >
                    Diagnostic tooltip layer.
                    Press Escape to dismiss
                    this layer first.
                  </FloatingOverlay>
                </div>
              </FloatingOverlay>
            </div>
          </FloatingOverlay>

          <div
            style={{
              padding: 24,

              border:
                '1px dashed var(--os-border-hover)',

              borderRadius:
                'var(--os-radius-md)',

              textAlign: 'center',

              color:
                'var(--os-text-secondary)',
            }}
          >
            Click here to test outside
            pointer dismissal.
          </div>

          <Button
            variant="secondary"
            onClick={() => {
              closeParent(
                'Closed all programmatically',
              );
            }}
          >
            Close all overlays
          </Button>

          <Separator label="Status" />

          <div>
            Parent:{' '}
            <strong>
              {parentOpen ? 'Open' : 'Closed'}
            </strong>
          </div>

          <div>
            Child:{' '}
            <strong>
              {childOpen ? 'Open' : 'Closed'}
            </strong>
          </div>

          <div>
            Tooltip layer:{' '}
            <strong>
              {tooltipOpen ? 'Open' : 'Closed'}
            </strong>
          </div>

          <span className="playground__muted">
            Last action: {lastAction}
          </span>
        </Panel>
      </div>
    </DemoSection>
  );
}