export type FloatingSide =
  | 'top'
  | 'bottom'
  | 'left'
  | 'right';

export type FloatingAlignment =
  | 'start'
  | 'center'
  | 'end';

export type FloatingPlacement =
  | FloatingSide
  | `${FloatingSide}-start`
  | `${FloatingSide}-end`;

export type FloatingDirection =
  | 'ltr'
  | 'rtl';

export interface FloatingPoint {
  x: number;
  y: number;
}

export interface FloatingSize {
  width: number;
  height: number;
}

export interface FloatingRect
  extends FloatingPoint,
    FloatingSize {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FloatingOverflow {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FloatingArrowPosition {
  x: number | null;

  y: number | null;

  centerOffset: number;
}

export interface FloatingPositionOptions {
  anchor: FloatingRect;

  floating: FloatingSize;

  viewport: FloatingRect;

  placement?: FloatingPlacement;

  direction?: FloatingDirection;

  offset?: number;

  viewportPadding?: number;

  flip?: boolean;

  shift?: boolean;

  shiftMainAxis?: boolean;

  matchAnchorWidth?: boolean;

  constrainSize?: boolean;

  arrowSize?: number;

  arrowPadding?: number;
}

export interface FloatingPositionResult {
  x: number;

  y: number;

  side: FloatingSide;

  alignment: FloatingAlignment;

  placement: FloatingPlacement;

  availableWidth: number;

  availableHeight: number;

  anchorWidth: number;

  anchorHeight: number;

  width: number;

  height: number;

  overflow: FloatingOverflow;

  arrow: FloatingArrowPosition;
}



// --------------------------------------------------
// Overlay management types
// --------------------------------------------------

export type OverlayId = string;

export type OverlayKind =
  | 'floating'
  | 'tooltip'
  | 'menu'
  | 'select'
  | 'popover'
  | 'dialog';

export type OverlayDismissChannel =
  | 'escape'
  | 'outside-pointer'
  | 'outside-focus';

export interface OverlayDismissPolicy {
  escape: boolean;

  outsidePointer: boolean;

  outsideFocus: boolean;
}

export interface OverlayRegistration {
  id: OverlayId;

  kind: OverlayKind;

  /**
   * undefined: automatically resolve the parent.
   * null: explicitly register as a root overlay.
   * string: explicitly register under that overlay.
   */
  parentId?: OverlayId | null;

  /**
   * Returns the overlay's rendered root.
   */
  getElement: () => HTMLElement | null;

  /**
   * Returns the physical trigger, if available.
   */
  getAnchor?: () => HTMLElement | null;

  /**
   * Additional elements that should be considered
   * part of the overlay during outside interactions.
   */
  getProtectedElements?:
    () => readonly (HTMLElement | null)[];

  dismissPolicy: OverlayDismissPolicy;

  /**
   * Prevents dismissal events from falling through
   * to underlying overlays when this overlay does
   * not handle a particular dismissal channel.
   */
  modal?: boolean;
}

export interface OverlayEntry
  extends OverlayRegistration {
  order: number;
}

export interface OverlaySnapshot {
  id: OverlayId;

  kind: OverlayKind;

  parentId: OverlayId | null;

  order: number;

  modal: boolean;

  dismissPolicy: OverlayDismissPolicy;
}