import type { ResolvedTheme } from '../theme';
import { isBelow, resolveResponsive } from '../responsive';
import type { GridProps, HStackProps, ImageProps, StackProps } from '../types';
import { px, type Style } from './util';

export const DEFAULT_SPACE = '2';

/** gap of a stack / grid, from a spacing step */
export function stackRecipe(
  direction: 'row' | 'column',
  { space = DEFAULT_SPACE, grow, wrap }: StackProps,
  t: ResolvedTheme,
): Style {
  const style: Style = { flexDirection: direction, gap: px(t, 'spacing', space) };
  // a flex child does not shrink below its content by default: `minWidth: 0` lets a long text wrap inside it
  if (grow) Object.assign(style, { flexGrow: 1, flexShrink: 1, minWidth: 0 });
  if (wrap) style.flexWrap = 'wrap';
  return style;
}

export function centerRecipe(): Style {
  return { alignItems: 'center', justifyContent: 'center' };
}

/** The direction of a row: `column` once the window is narrower than its `collapseBelow` breakpoint. */
export function hstackDirection(
  { collapseBelow }: Pick<HStackProps, 'collapseBelow'>,
  t: ResolvedTheme,
  width: number,
): 'row' | 'column' {
  return isBelow(width, collapseBelow, t.scale.breakpoints) ? 'column' : 'row';
}

/**
 * A grid as rows of equal cells, for the width of the window: the columns (a number, or one per breakpoint), the gap
 * between rows and between cells. Rows of `flex: 1` cells need no percentage and no `calc()`, so the grid is the same
 * on iOS, Android and the web; the last row is padded with empty cells so its cells keep the width of the others.
 */
export function gridRecipe(
  { columns = 2, space = DEFAULT_SPACE }: GridProps,
  t: ResolvedTheme,
  width = Number.POSITIVE_INFINITY,
): { columns: number; rows: Style; row: Style; cell: Style } {
  const gap = px(t, 'spacing', space);
  const n = Math.max(1, Math.floor(resolveResponsive(columns, width, t.scale.breakpoints) ?? 2));
  return {
    columns: n,
    rows: { flexDirection: 'column', gap },
    row: { flexDirection: 'row', gap },
    cell: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
  };
}

export function imageRecipe({ width, height, aspectRatio, radius }: ImageProps, t: ResolvedTheme): Style {
  const s: Style = {};
  if (width !== undefined) s.width = width;
  if (height !== undefined) s.height = height;
  if (aspectRatio !== undefined && aspectRatio > 0) s.aspectRatio = aspectRatio;
  // a fixed width never pushes the image out of a narrower parent
  if (typeof width === 'number') s.maxWidth = '100%';
  if (radius) s.borderRadius = px(t, 'radii', radius);
  return s;
}
