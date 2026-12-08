import { describe, expect, it } from 'vitest';
import { breakpointAt, isBelow, resolveResponsive } from './responsive';

const bp = { lg: 1024, sm: 640, md: 768 };

describe('breakpoints', () => {
  it('names the widest breakpoint reached, whatever the order of the registry', () => {
    expect(breakpointAt(0, bp)).toBe('base');
    expect(breakpointAt(639, bp)).toBe('base');
    expect(breakpointAt(640, bp)).toBe('sm');
    expect(breakpointAt(800, bp)).toBe('md');
    expect(breakpointAt(5000, bp)).toBe('lg');
  });

  it('resolves a value per breakpoint, falling back to the narrower ones', () => {
    const v = { base: 1, md: 3 };
    expect(resolveResponsive(v, 300, bp)).toBe(1);
    expect(resolveResponsive(v, 700, bp)).toBe(1);
    expect(resolveResponsive(v, 768, bp)).toBe(3);
    expect(resolveResponsive(v, 2000, bp)).toBe(3);
  });

  it('keeps a plain value, and takes the first value named when base is missing', () => {
    expect(resolveResponsive(2, 300, bp)).toBe(2);
    expect(resolveResponsive(undefined, 300, bp)).toBeUndefined();
    expect(resolveResponsive({ md: 'row' }, 300, bp)).toBe('row');
  });

  it('says whether a window is below a breakpoint, false for an unknown one', () => {
    expect(isBelow(700, 'md', bp)).toBe(true);
    expect(isBelow(768, 'md', bp)).toBe(false);
    expect(isBelow(10, 'xxl', bp)).toBe(false);
    expect(isBelow(10, undefined, bp)).toBe(false);
  });
});

describe('the contract stays pure', () => {
  it('imports react-native for its types only, so /contract loads in plain Node (the editor, a server)', async () => {
    const { readdirSync, readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const dir = join(import.meta.dirname);
    const files = [...readdirSync(dir), ...readdirSync(join(dir, 'recipes')).map((f) => `recipes/${f}`)].filter(
      (f) => f.endsWith('.ts') && !f.endsWith('.test.ts'),
    );
    const runtime = files.filter((f) =>
      /^import (?!type)[^;]*from 'react-native'/m.test(readFileSync(join(dir, f), 'utf8')),
    );
    expect(runtime).toEqual([]);
  });
});
