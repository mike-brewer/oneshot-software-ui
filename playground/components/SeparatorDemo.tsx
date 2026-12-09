import {
  Button,
  Panel,
  Separator,
  Switch,
  TextInput,
} from '../../src';

import { DemoSection } from './DemoSection';

export function SeparatorDemo() {
  return (
    <DemoSection
      title="Separator"
      description="Horizontal and vertical dividers with configurable thickness, spacing, line styles and labels."
    >
      <section>
        <h3>Thickness</h3>

        <div className="playground__column">
          <span className="playground__muted">
            Small — 1px
          </span>

          <Separator size="sm" />

          <span className="playground__muted">
            Medium — 2px
          </span>

          <Separator size="md" />

          <span className="playground__muted">
            Large — 3px
          </span>

          <Separator size="lg" />
        </div>
      </section>

      <section>
        <h3>Variants</h3>

        <div className="playground__column">
          <span className="playground__muted">
            Solid
          </span>

          <Separator variant="solid" />

          <span className="playground__muted">
            Dashed
          </span>

          <Separator variant="dashed" />

          <span className="playground__muted">
            Dotted
          </span>

          <Separator variant="dotted" />
        </div>
      </section>

      <section>
        <h3>Spacing</h3>

        <Panel variant="outline">
          <span>No spacing</span>

          <Separator spacing="none" />

          <span>Small spacing</span>

          <Separator spacing="sm" />

          <span>Medium spacing</span>

          <Separator spacing="md" />

          <span>Large spacing</span>

          <Separator spacing="lg" />

          <span>End</span>
        </Panel>
      </section>

      <section>
        <h3>Labels</h3>

        <div className="playground__column">
          <Separator
            label="Start aligned"
            labelPosition="start"
          />

          <Separator
            label="Center aligned"
            labelPosition="center"
          />

          <Separator
            label="End aligned"
            labelPosition="end"
          />
        </div>
      </section>

      <section>
        <h3>Vertical Orientation</h3>

        <div className="playground__row">
          <Button variant="secondary">
            Open
          </Button>

          <Button variant="secondary">
            Save
          </Button>

          <Separator orientation="vertical" />

          <Button variant="ghost">
            Undo
          </Button>

          <Button variant="ghost">
            Redo
          </Button>

          <Separator orientation="vertical" />

          <Button variant="ghost">
            Settings
          </Button>
        </div>
      </section>

      <section>
        <h3>Vertical Thickness</h3>

        <div
          className="playground__row"
          style={{ height: 48 }}
        >
          <span>Small</span>

          <Separator
            orientation="vertical"
            size="sm"
          />

          <span>Medium</span>

          <Separator
            orientation="vertical"
            size="md"
          />

          <span>Large</span>

          <Separator
            orientation="vertical"
            size="lg"
          />

          <span>End</span>
        </div>
      </section>

      <section>
        <h3>Example Settings Panel</h3>

        <Panel header="Project Settings">
          <div className="playground__column">
            <TextInput
              fullWidth
              defaultValue="My Project"
              aria-label="Project name"
            />

            <Separator
              label="Display"
              labelPosition="start"
              spacing="sm"
            />

            <Switch
              label="Show grid"
              defaultChecked
            />

            <Switch label="Show rulers" />

            <Separator
              label="Advanced"
              labelPosition="start"
              spacing="sm"
            />

            <Switch
              label="Hardware acceleration"
              defaultChecked
            />

            <Switch
              label="Enable debug mode"
            />
          </div>
        </Panel>
      </section>
    </DemoSection>
  );
}