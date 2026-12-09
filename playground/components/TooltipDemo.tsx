import {
  useRef,
  useState,
} from 'react';

import {
  Button,
  Checkbox,
  Dialog,
  Panel,
  Separator,
  Tooltip,
} from '../../src';

import {
  FloatingOverlay,
} from '../../src/primitives/FloatingOverlay';

import type {
  TooltipPlacement,
} from '../../src';

import {
  DemoSection,
} from './DemoSection';

const placements: TooltipPlacement[] = [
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

export function TooltipDemo() {
  const [disabled, setDisabled] =
    useState(false);

  const [showArrow, setShowArrow] =
    useState(true);

  const [popoverOpen, setPopoverOpen] =
    useState(false);

  const [dialogOpen, setDialogOpen] =
    useState(false);

  const popoverTriggerRef =
    useRef<HTMLButtonElement>(null);

  return (
    <DemoSection
      title="Tooltip Migration"
      description="Verification of managed positioning, timers, accessibility, and nested overlay behavior."
    >
      {/* Configuration */}

      <section>
        <h3>Configuration</h3>

        <div className="playground__row">
          <Checkbox
            label="Disable tooltips"
            checked={disabled}
            onCheckedChange={setDisabled}
          />

          <Checkbox
            label="Show arrows"
            checked={showArrow}
            onCheckedChange={setShowArrow}
          />
        </div>
      </section>

      {/* All twelve placements */}

      <section>
        <h3>All Twelve Placements</h3>

        <div
          style={{
            display: 'grid',

            gridTemplateColumns:
              'repeat(auto-fit, minmax(140px, 1fr))',

            gap: 16,
          }}
        >
          {placements.map((placement) => (
            <Tooltip
              key={placement}
              content={`Placement: ${placement}`}
              placement={placement}
              disabled={disabled}
              showArrow={showArrow}
              delay={200}
            >
              <Button
                variant="secondary"
                fullWidth
              >
                {placement}
              </Button>
            </Tooltip>
          ))}
        </div>
      </section>

      {/* Timer behavior */}

      <section>
        <h3>Opening and Closing Delays</h3>

        <div className="playground__row">
          <Tooltip
            content="Opens immediately."
            delay={0}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button>Immediate</Button>
          </Tooltip>

          <Tooltip
            content="Opens after 400 milliseconds."
            delay={400}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button>Default delay</Button>
          </Tooltip>

          <Tooltip
            content="Opens after one second."
            delay={1000}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button>Long delay</Button>
          </Tooltip>

          <Tooltip
            content="Remains open for 600 milliseconds after leaving."
            closeDelay={600}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button>Long close delay</Button>
          </Tooltip>
        </div>
      </section>

      {/* Content sizing */}

      <section>
        <h3>Content and Width Constraints</h3>

        <div className="playground__row">
          <Tooltip
            content="Short description"
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button variant="outline">
              Short content
            </Button>
          </Tooltip>

          <Tooltip
            content="This tooltip contains a longer description that should wrap naturally within its configured maximum width without extending beyond the application window."
            maxWidth={220}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button variant="outline">
              Long content
            </Button>
          </Tooltip>

          <Tooltip
            content={
              <div>
                <strong>Export project</strong>

                <Separator spacing="sm" />

                <span>
                  Save the current project
                  to a local file.
                </span>
              </div>
            }
            maxWidth={240}
            disabled={disabled}
            showArrow={showArrow}
          >
            <Button variant="outline">
              Rich content
            </Button>
          </Tooltip>
        </div>
      </section>

      {/* Disabled trigger */}

      <section>
        <h3>Disabled Trigger</h3>

        <Tooltip
          content="Export is unavailable until a project is opened."
          disabled={disabled}
          showArrow={showArrow}
        >
          <Button disabled>
            Export project
          </Button>
        </Tooltip>

        <span className="playground__muted">
          The trigger is disabled, but the
          surrounding Tooltip wrapper should
          still support pointer hover.
        </span>
      </section>

      {/* Managed overlay nesting */}

      <section>
        <h3>Tooltip Inside a Managed Overlay</h3>

        <Button
          ref={popoverTriggerRef}
          variant="secondary"
          aria-expanded={popoverOpen}
          onClick={() => {
            setPopoverOpen(
              (previous) => !previous,
            );
          }}
        >
          Toggle managed popover
        </Button>

        <FloatingOverlay
          open={popoverOpen}
          anchorRef={popoverTriggerRef}
          placement="bottom-start"
          variant="popover"
          minWidth={240}
          maxWidth={320}
          showArrow
          onDismiss={({ reason }) => {
            setPopoverOpen(false);

            if (reason === 'escape') {
              popoverTriggerRef.current
                ?.focus();
            }
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <strong>Managed parent overlay</strong>

            <span>
              Hover the button below, then
              press Escape twice.
            </span>

            <Tooltip
              content="The first Escape should dismiss this tooltip only."
              placement="right"
              delay={100}
              disabled={disabled}
              showArrow={showArrow}
            >
              <Button fullWidth>
                Nested tooltip
              </Button>
            </Tooltip>
          </div>
        </FloatingOverlay>
      </section>

      {/* Native Dialog containment */}

      <section>
        <h3>Tooltip Inside Dialog</h3>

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
          title="Tooltip portal test"
          description="Verify that tooltips render within the native dialog top layer."
          size="md"
        >
          <Panel variant="ghost">
            <Tooltip
              content="This tooltip should appear above the dialog content."
              placement="bottom"
              disabled={disabled}
              showArrow={showArrow}
            >
              <Button>
                Dialog tooltip
              </Button>
            </Tooltip>
          </Panel>
        </Dialog>
      </section>

      {/* Native title and accessibility */}

      <section>
        <h3>Accessibility and Native Title</h3>

        <span
          id="tooltip-migration-description"
          className="playground__muted"
        >
          Existing accessible description.
        </span>

        <Tooltip
          content="Additional custom tooltip description."
          disabled={disabled}
          showArrow={showArrow}
        >
          <button
            type="button"
            title="Original browser tooltip"
            aria-describedby="tooltip-migration-description"
            style={{
              background: 'var(--os-surface)',

              color: 'var(--os-text)',

              border:
                '1px solid var(--os-border)',

              borderRadius:
                'var(--os-radius-md)',

              padding: '8px 12px',

              fontFamily:
                'var(--os-font-family)',

              cursor: 'pointer',
            }}
          >
            Native HTML button
          </button>
        </Tooltip>
      </section>
    </DemoSection>
  );
}