import { describe, expect, it } from 'vitest';
import {
  daysIn,
  formatDate,
  monthGrid,
  parseDate,
  shiftMonth,
  sliderFraction,
  sliderValue,
  stackRecipe,
  gridRecipe,
  imageRecipe,
  hstackDirection,
  GLYPHS,
  defaultRegistry,
  resolveTheme,
} from './index';

const theme = resolveTheme(Object.keys(defaultRegistry.themes)[0]!);

describe('slider maths', () => {
  it('maps value <-> position, clamped', () => {
    expect(sliderFraction(25, 0, 100)).toBe(0.25);
    expect(sliderFraction(-5, 0, 100)).toBe(0);
    expect(sliderFraction(500, 0, 100)).toBe(1);
    expect(sliderFraction(1, 5, 5)).toBe(0);
  });
  it('snaps to the step and stays in range', () => {
    expect(sliderValue(0.33, 0, 100, 10)).toBe(30);
    expect(sliderValue(2, 0, 100, 10)).toBe(100);
    expect(sliderValue(0.5, 0, 1, 0.1)).toBe(0.5);
    expect(sliderValue(0.37, 0, 1, 0.25)).toBe(0.25);
  });
});

describe('calendar maths', () => {
  it('parses only real dates', () => {
    expect(parseDate('2024-02-29')).toEqual([2024, 2, 29]);
    expect(parseDate('2023-02-29')).toBeNull();
    expect(parseDate('2024-2-1')).toBeNull();
    expect(parseDate(undefined)).toBeNull();
  });
  it('knows month lengths, formats, and shifts across years', () => {
    expect(daysIn(2024, 2)).toBe(29);
    expect(daysIn(2023, 2)).toBe(28);
    expect(formatDate(2024, 3, 7)).toBe('2024-03-07');
    expect(shiftMonth(2024, 1, -1)).toEqual([2023, 12]);
    expect(shiftMonth(2024, 12, 1)).toEqual([2025, 1]);
  });
  it('lays the month out in weeks of 7 starting on the chosen day', () => {
    // 1 Feb 2024 is a Thursday
    const sun = monthGrid(2024, 2, { weekStartsOn: 0 });
    expect(sun.every((w) => w.length === 7)).toBe(true);
    expect(sun[0]!.findIndex((c) => c.day === 1)).toBe(4);
    const mon = monthGrid(2024, 2, { weekStartsOn: 1 });
    expect(mon[0]!.findIndex((c) => c.day === 1)).toBe(3);
    expect(sun.flat().filter((c) => c.day !== null)).toHaveLength(29);
  });
  it('disables days outside min / max', () => {
    const days = monthGrid(2024, 2, { min: '2024-02-05', max: '2024-02-20' }).flat();
    expect(days.find((c) => c.day === 4)!.disabled).toBe(true);
    expect(days.find((c) => c.day === 5)!.disabled).toBe(false);
    expect(days.find((c) => c.day === 21)!.disabled).toBe(true);
  });
});

describe('layout recipes', () => {
  it('gap comes from the spacing scale', () => {
    expect(stackRecipe('row', { space: '4' }, theme)).toEqual({ flexDirection: 'row', gap: theme.scale.spacing['4'] });
  });
  it('grid cells share the row, with no percentage nor calc() a phone would not understand', () => {
    const r = gridRecipe({ columns: 4 }, theme);
    expect(r.columns).toBe(4);
    expect(r.cell).toEqual({ flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 });
    expect(JSON.stringify(r)).not.toMatch(/calc|%/);
  });
  it('grid columns follow the breakpoints of the registry', () => {
    const columns = { base: 1, md: 2, lg: 4 };
    const bp = theme.scale.breakpoints;
    expect(gridRecipe({ columns }, theme, bp.md - 1).columns).toBe(1);
    expect(gridRecipe({ columns }, theme, bp.md).columns).toBe(2);
    expect(gridRecipe({ columns }, theme, bp.xl).columns).toBe(4);
    expect(gridRecipe({ columns }, theme).columns).toBe(4);
  });
  it('an image can be fluid: a share of its parent and a ratio, and a fixed width never overflows', () => {
    expect(imageRecipe({ source: 'x', width: '100%', aspectRatio: 1.5 }, theme)).toEqual({
      width: '100%',
      aspectRatio: 1.5,
    });
    expect(imageRecipe({ source: 'x', width: 480, height: 480 }, theme)).toEqual({
      width: 480,
      height: 480,
      maxWidth: '100%',
    });
  });
  it('a growing stack takes the space left and lets its text wrap', () => {
    expect(stackRecipe('column', { grow: true }, theme)).toMatchObject({ flexGrow: 1, flexShrink: 1, minWidth: 0 });
    expect(stackRecipe('column', {}, theme)).not.toHaveProperty('flexGrow');
  });
  it('a wrapping row sends what does not fit to the next line', () => {
    expect(stackRecipe('row', { wrap: true }, theme)).toMatchObject({ flexWrap: 'wrap' });
    expect(stackRecipe('row', {}, theme)).not.toHaveProperty('flexWrap');
  });
  it('a row collapses into a column below its breakpoint', () => {
    const bp = theme.scale.breakpoints;
    expect(hstackDirection({ collapseBelow: 'md' }, theme, bp.md - 1)).toBe('column');
    expect(hstackDirection({ collapseBelow: 'md' }, theme, bp.md)).toBe('row');
    expect(hstackDirection({}, theme, 10)).toBe('row');
    expect(hstackDirection({ collapseBelow: 'nope' }, theme, 10)).toBe('row');
  });
  it('every icon name has a glyph', () => {
    expect(Object.values(GLYPHS).every((g) => g.length > 0)).toBe(true);
  });
});
