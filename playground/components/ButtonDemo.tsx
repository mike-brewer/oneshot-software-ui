import { useState } from 'react';

import { Button } from '../../src';
import { DemoSection } from './DemoSection';

export function ButtonDemo() {
  const [clicks, setClicks] = useState(0);
  const [loading, setLoading] = useState(false);

  function handleLoading() {
    setLoading(true);

    window.setTimeout(() => {
      setLoading(false);
    }, 2000);
  }

  return (
    <DemoSection
      title="Button"
      description="Actions, variants, sizes, icons and loading states."
      defaultOpen
    >
      <section>
        <h3>Variants</h3>

        <div className="playground__row">
          <Button variant="primary">
            Primary
          </Button>

          <Button variant="secondary">
            Secondary
          </Button>

          <Button variant="outline">
            Outline
          </Button>

          <Button variant="ghost">
            Ghost
          </Button>

          <Button variant="danger">
            Danger
          </Button>
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__row">
          <Button disabled>Disabled</Button>

          <Button loading>Loading</Button>

          <Button
            variant="secondary"
            loading={loading}
            onClick={handleLoading}
          >
            Test Loading
          </Button>
        </div>
      </section>

      <section>
        <h3>Icons</h3>

        <div className="playground__row">
          <Button leftIcon={<span>+</span>}>
            Create
          </Button>

          <Button
            variant="secondary"
            rightIcon={<span>→</span>}
          >
            Continue
          </Button>
        </div>
      </section>

      <section>
        <h3>Full Width</h3>

        <Button fullWidth>
          Generate Sample
        </Button>
      </section>

      <section>
        <h3>Interactions</h3>

        <div className="playground__row">
          <Button
            onClick={() => setClicks((n) => n + 1)}
          >
            Clicked {clicks} times
          </Button>

          <Button
            variant="secondary"
            onClick={() => setClicks(0)}
          >
            Reset
          </Button>
        </div>
      </section>

      <section>
        <h3>Integrated Tooltips</h3>

        <div className="playground__row">
            <Button tooltip="Create a new project">
            New project
            </Button>

            <Button
            variant="secondary"
            tooltip="Save the current project"
            tooltipShortcut="Ctrl+S"
            >
            Save
            </Button>

            <Button
            variant="outline"
            tooltip="Export to a local file"
            tooltipShortcut="Ctrl+E"
            tooltipPlacement="bottom"
            >
            Export
            </Button>

            <Button
            variant="danger"
            tooltip="Permanently delete this project"
            >
            Delete
            </Button>
        </div>
        </section>

        <section>
        <h3>Tooltip Placements</h3>

        <div className="playground__row">
            <Button tooltip="Above" tooltipPlacement="top">
            Top
            </Button>

            <Button tooltip="Below" tooltipPlacement="bottom">
            Bottom
            </Button>

            <Button tooltip="Left side" tooltipPlacement="left">
            Left
            </Button>

            <Button tooltip="Right side" tooltipPlacement="right">
            Right
            </Button>
        </div>
        </section>

        <section>
        <h3>Disabled and Loading Tooltips</h3>

        <div className="playground__row">
            <Button
            disabled
            tooltip="Open a project before exporting"
            >
            Export
            </Button>

            <Button
            loading
            tooltip="Your project is currently being saved"
            >
            Saving
            </Button>

            <Button
            tooltip="Opens immediately"
            tooltipDelay={0}
            variant="secondary"
            >
            Immediate
            </Button>
        </div>
        </section>

        <section>
        <h3>Full Width with Tooltip</h3>

        <div style={{ width: 320, maxWidth: '100%' }}>
            <Button
            fullWidth
            tooltip="Create a new project"
            tooltipShortcut="Ctrl+N"
            >
            Create project
            </Button>
        </div>
        </section>
    </DemoSection>
  );
}