import { useState } from 'react';

import { Slider } from '../../src';
import { DemoSection } from './DemoSection';

export function SliderDemo() {
  const [value, setValue] = useState(50);

  return (
    <DemoSection
      title="Slider"
      description="Numeric range controls with configurable steps, labels and value formatting."
    >
      <section>
        <h3>Sizes</h3>

        <div className="playground__column">
          <Slider
            size="sm"
            label="Small"
            defaultValue={50}
            showValue
          />

          <Slider
            size="md"
            label="Medium"
            defaultValue={50}
            showValue
          />

          <Slider
            size="lg"
            label="Large"
            defaultValue={50}
            showValue
          />
        </div>
      </section>

      <section>
        <h3>States</h3>

        <div className="playground__column">
          <Slider
            label="Default"
            defaultValue={30}
            showValue
          />

          <Slider
            label="Disabled"
            defaultValue={65}
            showValue
            disabled
          />
        </div>
      </section>

      <section>
        <h3>Range and Step</h3>

        <div className="playground__column">
          <Slider
            label="Percentage"
            min={0}
            max={100}
            step={5}
            defaultValue={50}
            showValue
            showRange
            formatValue={(value) => `${value}%`}
          />

          <Slider
            label="Offset"
            min={-100}
            max={100}
            step={10}
            defaultValue={0}
            showValue
            showRange
          />

          <Slider
            label="Scale"
            min={0.1}
            max={3}
            step={0.1}
            defaultValue={1}
            showValue
            showRange
            formatValue={(value) =>
              `${value.toFixed(1)}x`
            }
          />
        </div>
      </section>

      <section>
        <h3>Value Formatting</h3>

        <div className="playground__column">
          <Slider
            label="Width"
            min={100}
            max={1000}
            step={10}
            defaultValue={500}
            showValue
            formatValue={(value) => `${value}px`}
          />

          <Slider
            label="Duration"
            min={0}
            max={10}
            step={0.1}
            defaultValue={2.5}
            showValue
            formatValue={(value) =>
              `${value.toFixed(1)}s`
            }
          />

          <Slider
            label="Budget"
            min={0}
            max={1000}
            step={10}
            defaultValue={250}
            showValue
            formatValue={(value) =>
              `$${value.toFixed(2)}`
            }
          />
        </div>
      </section>

      <section>
        <h3>Full Width</h3>

        <Slider
          fullWidth
          label="Intensity"
          defaultValue={75}
          showValue
          showRange
          formatValue={(value) => `${value}%`}
        />
      </section>

      <section>
        <h3>Centered Variant</h3>

        <div className="playground__column">
          <Slider
            variant="centered"
            label="Exposure"
            min={-100}
            max={100}
            step={5}
            defaultValue={0}
            showValue
            showRange
            formatValue={(value) =>
              value > 0 ? `+${value}` : `${value}`
            }
          />

          <Slider
            variant="centered"
            fullWidth
            label="Temperature Adjust"
            min={-50}
            max={50}
            step={1}
            defaultValue={0}
            showValue
            formatValue={(value) =>
              value > 0
                ? `+${value}K`
                : `${value}K`
            }
          />

          <Slider
            variant="centered"
            label="Saturation"
            min={-100}
            max={100}
            step={10}
            defaultValue={0}
            showValue
            showRange
            formatValue={(value) =>
              value > 0 ? `+${value}%` : `${value}%`
            }
          />
        </div>
      </section>

      <section>
        <h3>Controlled Value</h3>

        <div className="playground__column">
          <Slider
            fullWidth
            label="Primary slider"
            value={value}
            onValueChange={setValue}
            showValue
          />

          <Slider
            fullWidth
            label="Synchronized slider"
            value={value}
            onValueChange={setValue}
            showValue
          />

          <span className="playground__muted">
            Shared value: {value}
          </span>
        </div>
      </section>
    </DemoSection>
  );
}