/**
 * Breakpoints: a value that changes with the width of the window. The breakpoints are those of the registry
 * (`scale.breakpoints`, min-widths in px: sm 640, md 768, lg 1024...), so the components, the Tailwind preset and the
 * app agree on them. These functions are pure (the width is given); `useBreakpoint` and `useResponsive` of the providers
 * read the width of the window.
 */

/** A value for every width, or one per breakpoint: `{ base: 1, md: 2, lg: 3 }` (`base` is below the first breakpoint). */
export type Responsive<T> = T | Readonly<{ base?: T } & Partial<Record<string, T>>>;

const isPerBreakpoint = <T>(value: Responsive<T>): value is Readonly<Record<string, T>> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The breakpoints of a registry, from the narrowest. */
const ascending = (breakpoints: Record<string, number>) => Object.entries(breakpoints).sort(([, a], [, b]) => a - b);

/** The widest breakpoint a window of this width has reached, or `base` below them all. */
export function breakpointAt(width: number, breakpoints: Record<string, number>): string {
  let current = 'base';
  for (const [name, min] of ascending(breakpoints)) if (width >= min) current = name;
  return current;
}

/**
 * The value for a window of this width: the one of the widest breakpoint reached that the value names, else `base`,
 * else the first value it names. A plain value is the same at every width.
 */
export function resolveResponsive<T>(
  value: Responsive<T> | undefined,
  width: number,
  breakpoints: Record<string, number>,
): T | undefined {
  if (value === undefined || !isPerBreakpoint(value)) return value as T | undefined;
  let result = value.base;
  for (const [name, min] of ascending(breakpoints)) if (width >= min && value[name] !== undefined) result = value[name];
  return result ?? Object.values(value).find((v) => v !== undefined);
}

/** Whether a window of this width is narrower than a breakpoint of the registry (false for a name it does not have). */
export function isBelow(width: number, breakpoint: string | undefined, breakpoints: Record<string, number>): boolean {
  if (!breakpoint) return false;
  const min = breakpoints[breakpoint];
  return min !== undefined && width < min;
}
