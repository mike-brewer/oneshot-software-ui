// Standard component sizing.

export type ComponentSize =
  | 'sm'
  | 'md'
  | 'lg';

// Standard layout orientation.

export type Orientation =
  | 'horizontal'
  | 'vertical';

// Cross-axis alignment.

export type Alignment =
  | 'start'
  | 'center'
  | 'end'
  | 'stretch';

// Main-axis alignment.

export type Justification =
  | 'start'
  | 'center'
  | 'end'
  | 'between';

// Standard spacing presets.

export type Spacing =
  | 'none'
  | ComponentSize;

// Standard border radius presets.

export type Radius =
  | 'none'
  | ComponentSize;

// Shared container appearances.

export type ContainerVariant =
  | 'default'
  | 'filled'
  | 'outline'
  | 'ghost';

// Standard semantic feedback states.

export type FeedbackVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'error'
  | 'info';

// Common label positions.

export type LabelPosition =
  | 'left'
  | 'right';