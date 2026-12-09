import { useState } from 'react';

import {
  Button,
  Checkbox,
  Field,
  NumberInput,
  Panel,
  Select,
} from '../../src';

import type {
  NumberInputControlsPosition,
  NumberInputUpdateMode,
} from '../../src';

import { DemoSection } from './DemoSection';

const controlOptions = [
  { value: 'stacked', label: 'Stacked' },
  { value: 'split', label: 'Split' },
  { value: 'hidden', label: 'Hidden' },
];

const updateModeOptions = [
  { value: 'live', label: 'Live' },
  { value: 'commit', label: 'Commit' },
];

export function NumberInputDemo() {
  const [value, setValue] = useState(50);
  const [liveValue, setLiveValue] = useState(25);
  const [commitValue, setCommitValue] = useState(25);

  const [controlsPosition, setControlsPosition] =
    useState<NumberInputControlsPosition>('stacked');

  const [updateMode, setUpdateMode] =
    useState<NumberInputUpdateMode>('commit');

  const [repeatOnHold, setRepeatOnHold] =
    useState(true);

  const [configuredValue, setConfiguredValue] =
    useState(50);

  const [repeatDelay, setRepeatDelay] =
    useState(400);

  const [repeatInterval, setRepeatInterval] =
    useState(75);

  const [lastCommit, setLastCommit] =
    useState<number | null>(null);

  const [formResult, setFormResult] =
    useState('Not submitted');

  return (
    <DemoSection
      title="NumberInput"
      description="Numeric inputs with press-repeat, modifier keys, configurable controls and update modes."
    >
      <section>
        <h3>Basic Number Inputs</h3>

        <div className="playground__row">
          <NumberInput defaultValue={10} />

          <NumberInput
            defaultValue={50}
            min={0}
            max={100}
          />

          <NumberInput
            defaultValue={1.5}
            step={0.1}
            precision={2}
          />
        </div>
      </section>

      <section>
        <h3>Sizes</h3>

        <div className="playground__row">
          <NumberInput size="sm" defaultValue={10} />
          <NumberInput size="md" defaultValue={20} />
          <NumberInput size="lg" defaultValue={30} />
        </div>
      </section>

      <section>
        <h3>Control Positions</h3>

        <div className="playground__row">
          <NumberInput
            defaultValue={50}
            controlsPosition="stacked"
          />

          <NumberInput
            defaultValue={50}
            controlsPosition="split"
          />

          <NumberInput
            defaultValue={50}
            controlsPosition="hidden"
          />

          <NumberInput
            defaultValue={50}
            showControls={false}
          />
        </div>
      </section>

      <section>
        <h3>Prefixes and Suffixes</h3>

        <div className="playground__row">
          <NumberInput
            prefix="$"
            defaultValue={100}
            min={0}
            step={0.01}
          />

          <NumberInput
            suffix="%"
            defaultValue={75}
            min={0}
            max={100}
          />

          <NumberInput
            suffix="dB"
            defaultValue={-6}
            min={-60}
            max={12}
            step={0.5}
          />

          <NumberInput
            suffix="Hz"
            defaultValue={440}
            min={20}
            max={20000}
          />
        </div>
      </section>

      <section>
        <h3>Press and Hold</h3>

        <div className="playground__row">
          <NumberInput
            defaultValue={0}
            repeatOnHold
          />

          <NumberInput
            defaultValue={0}
            controlsPosition="split"
            repeatOnHold
            repeatDelay={250}
            repeatInterval={50}
          />

          <NumberInput
            defaultValue={0}
            repeatOnHold={false}
          />
        </div>
      </section>

      <section>
        <h3>Modifier Keys</h3>

        <NumberInput
          defaultValue={0}
          step={1}
          precision={2}
          shiftMultiplier={10}
          altMultiplier={0.1}
          controlsPosition="split"
        />

        <span className="playground__muted">
          Normal: 1 | Shift: 10 | Alt: 0.1
        </span>
      </section>

      <section>
        <h3>Live vs. Commit Updates</h3>

        <div className="playground__row">
          <Field label="Live">
            <NumberInput
              value={liveValue}
              onValueChange={setLiveValue}
              updateMode="live"
            />
          </Field>

          <Field label="Commit">
            <NumberInput
              value={commitValue}
              onValueChange={setCommitValue}
              updateMode="commit"
            />
          </Field>
        </div>

        <Panel variant="outline" padding="sm">
          <div>Live value: {liveValue}</div>
          <div>Committed value: {commitValue}</div>
        </Panel>
      </section>

      <section>
        <h3>Controlled Input</h3>

        <NumberInput
          value={value}
          onValueChange={setValue}
          min={0}
          max={100}
          suffix="%"
          controlsPosition="split"
        />

        <div className="playground__row">
          {[0, 25, 50, 75, 100].map((number) => (
            <Button
              key={number}
              size="sm"
              variant="secondary"
              onClick={() => setValue(number)}
            >
              {number}
            </Button>
          ))}
        </div>
      </section>

      <section>
        <h3>Disabled, Read-only and Invalid</h3>

        <div className="playground__row">
          <NumberInput defaultValue={25} disabled />

          <NumberInput defaultValue={50} readOnly />

          <NumberInput defaultValue={75} invalid />
        </div>
      </section>

      <section>
        <h3>Configurable NumberInput</h3>

        <Panel
          variant="outline"
          contentStyle={{
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <Field label="Control position">
            <Select
              options={controlOptions}
              value={controlsPosition}
              onValueChange={(value) =>
                setControlsPosition(
                  value as NumberInputControlsPosition,
                )
              }
              fullWidth
            />
          </Field>

          <Field label="Update mode">
            <Select
              options={updateModeOptions}
              value={updateMode}
              onValueChange={(value) =>
                setUpdateMode(
                  value as NumberInputUpdateMode,
                )
              }
              fullWidth
            />
          </Field>

          <Checkbox
            label="Repeat on hold"
            checked={repeatOnHold}
            onCheckedChange={setRepeatOnHold}
          />

          <Field label="Repeat delay">
            <NumberInput
              value={repeatDelay}
              onValueChange={setRepeatDelay}
              min={100}
              max={2000}
              step={50}
              precision={0}
              suffix="ms"
              fullWidth
            />
          </Field>

          <Field label="Repeat interval">
            <NumberInput
              value={repeatInterval}
              onValueChange={setRepeatInterval}
              min={25}
              max={500}
              step={25}
              precision={0}
              suffix="ms"
              fullWidth
            />
          </Field>

          <Field label="Configured input">
            <NumberInput
              value={configuredValue}
              onValueChange={setConfiguredValue}
              onValueCommit={setLastCommit}
              controlsPosition={controlsPosition}
              updateMode={updateMode}
              repeatOnHold={repeatOnHold}
              repeatDelay={repeatDelay}
              repeatInterval={repeatInterval}
              min={0}
              max={100}
              step={1}
              suffix="%"
              fullWidth
            />
          </Field>

          <span className="playground__muted">
            Value: {configuredValue} |
            Last commit: {lastCommit ?? 'None'}
          </span>
        </Panel>
      </section>

      <section>
        <h3>Form Integration and Reset</h3>

        <form
          className="playground__column"
          onSubmit={(event) => {
            event.preventDefault();

            const data = new FormData(
              event.currentTarget,
            );

            setFormResult(
              JSON.stringify(Object.fromEntries(data)),
            );
          }}
        >
          <Field label="Quantity">
            <NumberInput
              name="quantity"
              defaultValue={5}
              min={1}
              max={100}
              precision={0}
              fullWidth
            />
          </Field>

          <Field label="Price">
            <NumberInput
              name="price"
              defaultValue={19.99}
              min={0}
              step={0.01}
              precision={2}
              prefix="$"
              fullWidth
            />
          </Field>

          <div className="playground__row">
            <Button type="submit">
              Submit
            </Button>

            <Button type="reset" variant="secondary">
              Reset
            </Button>
          </div>

          <span className="playground__muted">
            {formResult}
          </span>
        </form>
      </section>
    </DemoSection>
  );
}