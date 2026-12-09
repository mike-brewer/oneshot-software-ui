import { useState } from 'react';

import { IconButton } from '../../src';
import { DemoSection } from './DemoSection';

type IconName =
  | 'plus'
  | 'settings'
  | 'download'
  | 'trash'
  | 'refresh'
  | 'play'
  | 'pause'
  | 'folder';

function DemoIcon({ name }: { name: IconName }) {
  const paths: Record<IconName, React.ReactNode> = {
    plus: (
      <path d="M12 5v14M5 12h14" />
    ),

    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
        <circle cx="12" cy="12" r="7" />
      </>
    ),

    download: (
      <>
        <path d="M12 3v12m-5-5 5 5 5-5" />
        <path d="M4 16v4h16v-4" />
      </>
    ),

    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3" />
        <path d="m5 6 1 15h12l1-15M10 10v7M14 10v7" />
      </>
    ),

    refresh: (
      <>
        <path d="M20 7a9 9 0 1 0 1 9" />
        <path d="M20 2v5h-5" />
      </>
    ),

    play: (
      <path d="m8 5 12 7-12 7z" />
    ),

    pause: (
      <>
        <path d="M9 5v14M15 5v14" />
      </>
    ),

    folder: (
      <path d="M3 5h7l2 3h9v12H3z" />
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function SaveTooltipDemoIcon() {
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
      <path d="M4 3h13l3 3v15H4Z" />
      <path d="M8 3v7h8V3M8 21v-7h8v7" />
    </svg>
  );
}

export function IconButtonDemo() {
  const [playing, setPlaying] = useState(false);
  const [clicks, setClicks] = useState(0);

  return (
    <DemoSection
      title="IconButton"
      description="Compact square buttons for icons, toolbars and application actions."
    >
      <section>
        <h3>Variants</h3>

        <div className="playground__row">
          <IconButton
            variant="primary"
            icon={<DemoIcon name="plus" />}
            aria-label="Create"
          />

          <IconButton
            variant="secondary"
            icon={<DemoIcon name="settings" />}
            aria-label="Settings"
          />

          <IconButton
            variant="outline"
            icon={<DemoIcon name="folder" />}
            aria-label="Open folder"
          />

          <IconButton
            variant="ghost"
            icon={<DemoIcon name="refresh" />}
            aria-label="Refresh"
          />

          <IconButton
            variant="danger"
            icon={<DemoIcon name="trash" />}
            aria-label="Delete"
          />
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <IconButton
            size="sm"
            icon={<DemoIcon name="download" />}
            aria-label="Small download button"
          />

          <IconButton
            size="md"
            icon={<DemoIcon name="download" />}
            aria-label="Medium download button"
          />

          <IconButton
            size="lg"
            icon={<DemoIcon name="download" />}
            aria-label="Large download button"
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__row">
          <IconButton
            icon={<DemoIcon name="plus" />}
            aria-label="Default"
          />

          <IconButton
            icon={<DemoIcon name="plus" />}
            aria-label="Disabled"
            disabled
          />

          <IconButton
            icon={<DemoIcon name="plus" />}
            aria-label="Loading"
            loading
          />
        </div>
      </section>

      <section>
        <h3>Example Toolbar</h3>

        <div className="playground__row">
          <IconButton
            variant="ghost"
            icon={<DemoIcon name="folder" />}
            aria-label="Open folder"
          />

          <IconButton
            variant="ghost"
            icon={<DemoIcon name="download" />}
            aria-label="Export"
          />

          <IconButton
            variant="ghost"
            icon={<DemoIcon name="refresh" />}
            aria-label="Refresh"
          />

          <IconButton
            variant="ghost"
            icon={<DemoIcon name="settings" />}
            aria-label="Settings"
          />
        </div>
      </section>

      <section>
        <h3>Interactions</h3>

        <div className="playground__row">
          <IconButton
            variant="primary"
            icon={
              <DemoIcon
                name={playing ? 'pause' : 'play'}
              />
            }
            aria-label={playing ? 'Pause' : 'Play'}
            onClick={() => setPlaying((v) => !v)}
          />

          <span className="playground__muted">
            {playing ? 'Playing' : 'Paused'}
          </span>
        </div>

        <div className="playground__row">
          <IconButton
            icon={<DemoIcon name="plus" />}
            aria-label="Increment counter"
            onClick={() => setClicks((v) => v + 1)}
          />

          <IconButton
            icon={<DemoIcon name="refresh" />}
            aria-label="Reset counter"
            onClick={() => setClicks(0)}
          />

          <span className="playground__muted">
            Clicks: {clicks}
          </span>
        </div>
      </section>

      <section>
        <h3>Integrated IconButton Tooltips</h3>

        <div className="playground__row">
            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="Save all project changes"
            tooltipShortcut="Ctrl+S"
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltipPlacement="bottom"
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip={false}
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="No changes to save"
            disabled
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="Saving project..."
            loading
            />
        </div>
        </section>

        <section>
        <h3>IconButton Tooltip Sizes</h3>

        <div className="playground__row">
            <IconButton
            size="sm"
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltipShortcut="Ctrl+S"
            />

            <IconButton
            size="md"
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltipShortcut="Ctrl+S"
            />

            <IconButton
            size="lg"
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltipShortcut="Ctrl+S"
            />
        </div>
        </section>

        <section>
        <h3>IconButton Tooltip Delays</h3>

        <div className="playground__row">
            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="Opens immediately"
            tooltipDelay={0}
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="2 second delay"
            tooltipDelay={2000}
            />

            <IconButton
            icon={<SaveTooltipDemoIcon />}
            aria-label="Save project"
            tooltip="Instant with shortcut"
            tooltipShortcut="Ctrl+S"
            tooltipDelay={0}
            />
        </div>
        </section>
    </DemoSection>
  );
}