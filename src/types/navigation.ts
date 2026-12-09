export type NavigationOrientation =
  | 'horizontal'
  | 'vertical'
  | 'both';

export type NavigationDirection =
  | 'ltr'
  | 'rtl';

export type NavigationAction =
  | 'next'
  | 'previous'
  | 'first'
  | 'last';

export type NavigationFocusStrategy =
  | 'none'
  | 'first'
  | 'last';

export interface NavigationItem {
  id: string;

  disabled?: boolean;

  textValue?: string;
}

export interface NavigationKeyOptions {
  orientation?: NavigationOrientation;

  direction?: NavigationDirection;

  homeEnd?: boolean;
}

export interface NavigationMoveOptions {
  loop?: boolean;
}