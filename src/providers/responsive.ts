import { useWindowDimensions } from 'react-native';
import { breakpointAt, isBelow, resolveResponsive, type Responsive } from '../contract';
import { useResolvedTheme } from './provider';

/** The widest breakpoint of the theme the window has reached (`base` below the first), updated when the window resizes. */
export function useBreakpoint(): string {
  const { width } = useWindowDimensions();
  return breakpointAt(width, useResolvedTheme().scale.breakpoints);
}

/** A value that changes with the window: `useResponsive({ base: 1, md: 2 })` is 1 on a phone and 2 from `md` up. */
export function useResponsive<T>(value: Responsive<T>): T | undefined {
  const { width } = useWindowDimensions();
  return resolveResponsive(value, width, useResolvedTheme().scale.breakpoints);
}

/** The width of the window, for the recipes that depend on it. */
export const useWindowWidth = (): number => useWindowDimensions().width;

/** The direction of an HStack for the window (`row`, or `column` below its `collapseBelow`): for the adapters' stacks. */
export function useHStackDirection(collapseBelow: string | undefined): 'row' | 'column' {
  const { width } = useWindowDimensions();
  return isBelow(width, collapseBelow, useResolvedTheme().scale.breakpoints) ? 'column' : 'row';
}
