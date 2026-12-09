import { createContext, useContext } from 'react';

import type {
  ComponentSize,
  Orientation,
} from '../../types/components';

export interface ToolbarContextValue {
  orientation: Orientation;
  size: ComponentSize;
}

export const ToolbarContext =
  createContext<ToolbarContextValue>({
    orientation: 'horizontal',
    size: 'md',
  });

export function useToolbarContext(): ToolbarContextValue {
  return useContext(ToolbarContext);
}