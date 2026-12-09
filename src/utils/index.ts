// CSS class utilities

export {
  classNames,
} from './classNames';

export type {
  ClassValue,
  ClassDictionary,
} from './classNames';

// Numeric utilities

export {
  clamp,
} from './clamp';

export {
  normalizeRange,
} from './normalizeRange';

export type {
  NumericRange,
  NormalizeRangeOptions,
} from './normalizeRange';

export {
  getDecimalPlaces,
} from './getDecimalPlaces';

export {
  roundToPrecision,
} from './roundToPrecision';

// Event utilities

export {
  composeEventHandlers,
} from './composeEventHandlers';

export type {
  PreventableEvent,
  EventHandler,
  ComposeEventHandlersOptions,
} from './composeEventHandlers';

// Navigation utilities

export {
  getEnabledItems,
  isEnabledItem,
  getFirstEnabledItem,
  getLastEnabledItem,
  resolveActiveId,
  getNavigationAction,
  getNextActiveId,
} from './keyboardNavigation';

// Floating positioning utilities

export {
  createFloatingRect,
  createPointRect,
  parseFloatingPlacement,
  createFloatingPlacement,
  getOppositeSide,
  isVerticalSide,
  getAvailableSpace,
  calculateFloatingOverflow,
  computeFloatingPosition,
} from './floatingPosition';

// Floating DOM utilities

export {
  getElementRect,
  getFloatingElementSize,
  getViewportRect,
  isElementVisible,
  intersectsViewport,
  getFloatingDocument,
  getFloatingWindow,
} from './floatingDom';


// Overlay root utilities

export {
  getOverlayRoot,
  getOpenDialogAncestor,
} from './getOverlayRoot';

export type {
  GetOverlayRootOptions,
} from './getOverlayRoot';