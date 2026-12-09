import { useState, type CSSProperties } from 'react';

import {
  Button,
  IconButton,
  Checkbox,
  Field,
  Panel,
  Select,
  Slider,
  Switch,
  TextInput,
} from '../../src';

import type {
  PanelPadding,
  PanelRadius,
  PanelVariant,
} from '../../src';

import { DemoSection } from './DemoSection';

const variants: PanelVariant[] = [
  'default',
  'filled',
  'outline',
  'ghost',
];

const paddings: PanelPadding[] = [
  'none',
  'sm',
  'md',
  'lg',
];

const radii: PanelRadius[] = [
  'none',
  'sm',
  'md',
  'lg',
];

function SettingsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
      <path d="M8 4v6M16 9v6M10 14v6" />
    </svg>
  );
}

function StatefulContent() {
  const [count, setCount] = useState(0);

  return (
    <div className="playground__column">
      <TextInput
        placeholder="Enter some text"
        fullWidth
      />

      <Button
        variant="secondary"
        onClick={() => setCount((value) => value + 1)}
      >
        Count: {count}
      </Button>
    </div>
  );
}

export function PanelDemo() {
  const [collapsed, setCollapsed] = useState(false);
  const [animated, setAnimated] = useState(true);
  const [keepMounted, setKeepMounted] = useState(true);

  const [headerPadding, setHeaderPadding] =
    useState<PanelPadding>('sm');

  const [contentPadding, setContentPadding] =
    useState<PanelPadding>('md');

  const [footerPadding, setFooterPadding] =
    useState<PanelPadding>('lg');

  const [headerDivider, setHeaderDivider] =
    useState(true);

  const [footerDivider, setFooterDivider] =
    useState(true);

  const [volume, setVolume] = useState(75);
  const [pan, setPan] = useState(0);
  const [enabled, setEnabled] = useState(true);

  const [lastAction, setLastAction] = useState('None');

  return (
    <DemoSection
      title="Panel"
      description="Container variants, independent sections, collapsible content and configurable styling."
    >
      <section>
        <h3>Variants</h3>

        <div className="playground__column">
          {variants.map((variant) => (
            <Panel
              key={variant}
              variant={variant}
              header={<strong>{variant}</strong>}
              footer="Panel footer"
            >
              Panel content
            </Panel>
          ))}
        </div>
      </section>

      <section>
        <h3>Padding</h3>

        <div className="playground__row">
          {paddings.map((padding) => (
            <Panel
              key={padding}
              padding={padding}
            >
              Padding: {padding}
            </Panel>
          ))}
        </div>
      </section>

      <section>
        <h3>Radius</h3>

        <div className="playground__row">
          {radii.map((radius) => (
            <Panel
              key={radius}
              radius={radius}
            >
              Radius: {radius}
            </Panel>
          ))}
        </div>
      </section>

      <section>
        <h3>Collapsible Panels</h3>

        <div className="playground__column">
          <Panel
            header="Expanded by default"
            collapsible
          >
            Click the header to collapse this panel.
          </Panel>

          <Panel
            header="Collapsed by default"
            collapsible
            defaultCollapsed
          >
            Click the header to expand this panel.
          </Panel>

          <Panel
            header="Leading collapse icon"
            collapsible
            collapseIconPosition="start"
            footer={
              <Button size="sm">
                Save changes
              </Button>
            }
          >
            Both content and footer collapse.
          </Panel>
        </div>
      </section>

      <section>
        <h3>Controlled Collapse</h3>

        <div className="playground__row">
          <Button
            variant="secondary"
            onClick={() => setCollapsed(false)}
          >
            Expand
          </Button>

          <Button
            variant="secondary"
            onClick={() => setCollapsed(true)}
          >
            Collapse
          </Button>

          <Checkbox
            label="Animate"
            checked={animated}
            onCheckedChange={setAnimated}
          />

          <Checkbox
            label="Keep mounted"
            checked={keepMounted}
            onCheckedChange={setKeepMounted}
          />
        </div>

        <Panel
          header="Controlled panel"
          collapsible
          collapsed={collapsed}
          onCollapsedChange={setCollapsed}
          animated={animated}
          keepMounted={keepMounted}
          fullWidth
        >
          <StatefulContent />
        </Panel>
      </section>

      <section>
        <h3>Mounted Content Behavior</h3>

        <div className="playground__column">
          <Panel
            header="Preserve child state"
            collapsible
            keepMounted
          >
            <StatefulContent />
          </Panel>

          <Panel
            header="Reset child state on collapse"
            collapsible
            keepMounted={false}
          >
            <StatefulContent />
          </Panel>
        </div>
      </section>

      <section>
        <h3>Independent Section Padding</h3>

        <div className="playground__row">
          <Field label="Header">
            <Select
              options={paddings.map((value) => ({
                value,
                label: value,
              }))}
              value={headerPadding}
              onValueChange={(value) =>
                setHeaderPadding(value as PanelPadding)
              }
            />
          </Field>

          <Field label="Content">
            <Select
              options={paddings.map((value) => ({
                value,
                label: value,
              }))}
              value={contentPadding}
              onValueChange={(value) =>
                setContentPadding(value as PanelPadding)
              }
            />
          </Field>

          <Field label="Footer">
            <Select
              options={paddings.map((value) => ({
                value,
                label: value,
              }))}
              value={footerPadding}
              onValueChange={(value) =>
                setFooterPadding(value as PanelPadding)
              }
            />
          </Field>
        </div>

        <div className="playground__row">
          <Checkbox
            label="Header divider"
            checked={headerDivider}
            onCheckedChange={setHeaderDivider}
          />

          <Checkbox
            label="Footer divider"
            checked={footerDivider}
            onCheckedChange={setFooterDivider}
          />
        </div>

        <Panel
          header="Header section"
          footer="Footer section"
          headerPadding={headerPadding}
          contentPadding={contentPadding}
          footerPadding={footerPadding}
          headerDivider={headerDivider}
          footerDivider={footerDivider}
        >
          Content section
        </Panel>
      </section>

      <section>
        <h3>Independent Section Styling</h3>

        <Panel
          header={<strong>Custom panel</strong>}
          footer="Custom footer"
          collapsible
          style={{
            '--os-panel-header-background': '#292929',
            '--os-panel-content-background': '#191919',
            '--os-panel-footer-background': '#252525',
            '--os-panel-divider-color': '#454545',
          } as CSSProperties}
        >
          Each section has an independent background.
        </Panel>
      </section>

      <section>
        <h3>Header Actions</h3>

        <Panel
          header={<strong>Project settings</strong>}
          collapsible
          headerActions={
            <IconButton
              icon={<SettingsIcon />}
              aria-label="Settings"
              variant="ghost"
              size="sm"
              onClick={() => setLastAction('Settings clicked')}
            />
          }
        >
          Header actions do not toggle the panel.

          <p>Last action: {lastAction}</p>
        </Panel>
      </section>

      <section>
        <h3>Nested Panels</h3>

        <Panel
          header="Application preferences"
          collapsible
        >
          <div className="playground__column">
            <Panel
              header="General"
              collapsible
              variant="outline"
            >
              <Switch
                label="Automatic updates"
                defaultChecked
              />
            </Panel>

            <Panel
              header="Appearance"
              collapsible
              variant="outline"
            >
              <Switch
                label="Dark mode"
                defaultChecked
              />
            </Panel>

            <Panel
              header="Advanced"
              collapsible
              defaultCollapsed
              variant="outline"
            >
              <Checkbox label="Enable diagnostics" />
            </Panel>
          </div>
        </Panel>
      </section>

      <section>
        <h3>Audio Plugin Example</h3>

        <Panel
          header={<strong>Output</strong>}
          collapsible
          headerPadding="sm"
          contentPadding="md"
          headerActions={
            <Switch
              aria-label="Enable output"
              size="sm"
              checked={enabled}
              onCheckedChange={setEnabled}
            />
          }
          footer={
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              onClick={() => {
                setVolume(75);
                setPan(0);
              }}
            >
              Reset parameters
            </Button>
          }
        >
          <div className="playground__column">
            <Slider
              label="Volume"
              min={0}
              max={100}
              value={volume}
              onValueChange={setVolume}
              formatValue={(value) => `${value}%`}
              disabled={!enabled}
              showValue
              fullWidth
            />

            <Slider
              label="Pan"
              min={-100}
              max={100}
              value={pan}
              onValueChange={setPan}
              formatValue={(value) =>
                value === 0
                  ? 'Center'
                  : `${Math.abs(value)}${value < 0 ? 'L' : 'R'}`
              }
              disabled={!enabled}
              showValue
              fullWidth
            />
          </div>
        </Panel>
      </section>
    </DemoSection>
  );
}