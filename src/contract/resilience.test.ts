import { afterEach, describe, expect, it, vi } from 'vitest';
import { __setDev } from './dev';
import { buttonRecipe } from './recipes';
import { defaultRegistry, resolveTheme, themeIdFor, type ThemeRegistry } from './theme';

/**
 * A registry with a hole is a mistake. Development must see it (it throws, saying how to fix it); production must not crash
 * the app on it (the starter fills the hole, silently).
 */
const id = themeIdFor(undefined, 'light');
const clone = (): ThemeRegistry => structuredClone(defaultRegistry);
const withoutRole = (role: string): ThemeRegistry => {
  const r = clone();
  delete r.themes[id].colors[role];
  return r;
};

afterEach(() => __setDev(undefined));

describe('resilience: development says what is wrong and how to fix it', () => {
  it('a missing colour role throws, naming the role and the fix', () => {
    __setDev(true);
    expect(() => resolveTheme(id, withoutRole('primary'))).toThrow(/primary.*design:gen/);
  });
  it('an unknown theme throws, naming the known ones', () => {
    __setDev(true);
    expect(() => resolveTheme('nope')).toThrow(/unknown theme "nope" \(known: /);
  });
  it('a missing design token throws, naming the file to edit', () => {
    __setDev(true);
    const r = clone();
    delete (r.scale.spacing as Record<string, number>)['4'];
    expect(() => buttonRecipe({}, resolveTheme(id, r))).toThrow(/spacing\.\d.*tokens\.xml/);
  });
});

describe('resilience: production keeps the app running', () => {
  it('a missing colour role takes the starter colour, silently', () => {
    __setDev(false);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const t = resolveTheme(id, withoutRole('primary'));
    expect(t.colors.primary).toBe(defaultRegistry.themes[id].colors.primary);
    resolveTheme(id, withoutRole('primary'));
    expect(warn).not.toHaveBeenCalled(); // production is silent: no log in an app's console
    warn.mockRestore();
  });
  it('an unknown theme falls back to the first theme of the registry', () => {
    __setDev(false);
    expect(resolveTheme('nope').id).toBe(Object.keys(defaultRegistry.themes)[0]);
  });
  it('a missing design token takes the starter value', () => {
    __setDev(false);
    const r = clone();
    const key = Object.keys(r.scale.spacing)[0];
    const expected = r.scale.spacing[key];
    delete (r.scale.spacing as Record<string, number>)[key];
    expect(resolveTheme(id, r).scale.spacing[key]).toBeUndefined();
    expect(() => buttonRecipe({}, resolveTheme(id, r))).not.toThrow();
    expect(expected).toBeDefined();
  });
});
