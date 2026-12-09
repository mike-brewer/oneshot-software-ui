import { useState } from 'react';

import { Switch } from '../../src';
import { DemoSection } from './DemoSection';

export function SwitchDemo() {
  const [enabled, setEnabled] = useState(true);

  return (
    <DemoSection
      title="Switch"
      description="Boolean toggle controls with configurable sizes and labels."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <Switch
            size="sm"
            label="Small"
            defaultChecked
          />

          <Switch
            size="md"
            label="Medium"
            defaultChecked
          />

          <Switch
            size="lg"
            label="Large"
            defaultChecked
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__row">
          <Switch
            label="Unchecked"
          />

          <Switch
            label="Checked"
            defaultChecked
          />

          <Switch
            label="Disabled"
            disabled
          />

          <Switch
            label="Disabled checked"
            defaultChecked
            disabled
          />
        </div>
      </section>

      <section>
        <h3>Label Position</h3>

        <div className="playground__row">
          <Switch
            label="Left label"
            labelPosition="left"
            defaultChecked
          />

          <Switch
            label="Right label"
            labelPosition="right"
            defaultChecked
          />

          <Switch
            aria-label="Switch without visible label"
            defaultChecked
          />
        </div>
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <Switch
            checked={enabled}
            onCheckedChange={setEnabled}
            label="Enable feature"
          />

          <span className="playground__muted">
            Current value: {String(enabled)}
          </span>
        </div>
      </section>

      <section>
        <h3>Example Settings</h3>

        <div className="playground__column">
          <Switch
            label="Show grid"
            defaultChecked
          />

          <Switch
            label="Snap to grid"
            defaultChecked
          />

          <Switch
            label="Show guides"
          />

          <Switch
            label="Enable preview"
            defaultChecked
          />
        </div>
      </section>
    </DemoSection>
  );
}