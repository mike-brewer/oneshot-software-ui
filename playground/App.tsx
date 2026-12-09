import { ButtonDemo } from './components/ButtonDemo';
import { IconDemo } from './components/IconDemo';
import { IconButtonDemo } from './components/IconButtonDemo';

import { TextInputDemo } from './components/TextInputDemo';
import { TextAreaDemo } from './components/TextAreaDemo';
import { NumberInputDemo } from './components/NumberInputDemo';

import { CheckboxDemo } from './components/CheckboxDemo';
import { SwitchDemo } from './components/SwitchDemo';
import { SliderDemo } from './components/SliderDemo';
import { SelectDemo } from './components/SelectDemo';
import { SegmentedControlDemo } from './components/SegmentedControlDemo';

import { PanelDemo } from './components/PanelDemo';
import { SeparatorDemo } from './components/SeparatorDemo';
import { FieldDemo } from './components/FieldDemo';
import { ToolbarDemo } from './components/ToolbarDemo';
import { TabsDemo } from './components/TabsDemo';

import { TooltipDemo } from './components/TooltipDemo';
import { DialogDemo } from './components/DialogDemo';
import { MenuDemo } from './components/MenuDemo';

import { ToastDemo } from './components/ToastDemo';
import { ProgressBarDemo } from './components/ProgressBarDemo';
import { OverlayPrimitivesDemo } from './components/OverlayPrimitivesDemo';
import { NestedOverlayDemo } from './components/NestedOverlayDemo';

export function App() {
  return (
    <main className="playground">
      <header className="playground__header">
        <h1>OneShot UI</h1>
        <p>Component development playground</p>
      </header>

      <div className="playground__demos">
        {/* Icons */}

        <IconDemo />

        {/* Inputs & Controls */}

        <ButtonDemo />
        <IconButtonDemo />

        <TextInputDemo />
        <TextAreaDemo />
        <NumberInputDemo />

        <CheckboxDemo />
        <SwitchDemo />
        <SliderDemo />
        <SelectDemo />
        <SegmentedControlDemo />

        {/* Layout & Structure */}

        <PanelDemo />
        <SeparatorDemo />
        <FieldDemo />
        <ToolbarDemo />
        <TabsDemo />

        {/* Feedback & Overlays */}

        <TooltipDemo />
        <DialogDemo />
        <MenuDemo />

        <ToastDemo />
        <ProgressBarDemo />

        <OverlayPrimitivesDemo />
        <NestedOverlayDemo />
      </div>
    </main>
  );
}