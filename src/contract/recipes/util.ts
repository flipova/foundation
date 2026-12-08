import { isDev, warnOnce } from '../dev';
import { defaultRegistry, type ResolvedTheme } from '../theme';

/** Plain numbers / '#rrggbb' / 'rgba()' strings, valid as React Native and web style props. */
export type Style = Record<string, string | number | { width: number; height: number }>;

type NumericScale = 'spacing' | 'radii' | 'fontSizes' | 'fontWeights' | 'opacity' | 'duration';

/** A value of a scale, or an error naming the token the registry lacks (never a silent `undefined` style). */
export const px = (theme: ResolvedTheme, scale: NumericScale, key: string): number => {
  const v = theme.scale[scale][key];
  if (v !== undefined) return v;
  // a registry that lacks a token is a mistake development must see; production takes the starter's value rather than crash
  const starter = defaultRegistry.scale[scale][key];
  if (isDev() || starter === undefined)
    throw new Error(
      `design token ${scale}.${key} is missing from the registry: add it to design/tokens.xml, then run \`npm run design:gen\``,
    );
  warnOnce(
    `token:${scale}.${key}`,
    `design token ${scale}.${key} is missing from the registry: the starter's value is used`,
  );
  return starter;
};

export const weight = (theme: ResolvedTheme, key: string): string => String(px(theme, 'fontWeights', key));

/** The roles of `scale.fontFamilies` the recipes use: running text, titles, code. */
export type FontRole = 'body' | 'heading' | 'mono';

/**
 * The font family of a role for the platform of the theme: the `web` value in a browser (a CSS font stack, often
 * `var(--font-sans)`), the `native` value on iOS and Android. The provider records the platform in the resolved theme
 * (`theme.platform`); a theme resolved outside one (Node, the editor's preview) is drawn as on the web. A role the
 * registry lacks falls back to `body`; nothing is set when the value names the platform's own font (`System`).
 */
export const fontFamily = (
  theme: ResolvedTheme,
  role: FontRole = 'body',
  os: string = theme.platform ?? 'web',
): string | undefined => {
  const families = theme.scale.fontFamilies ?? {};
  const f = families[role] ?? families.body;
  if (!f) return undefined;
  const value = os === 'web' ? (f.web ?? f.native) : f.native;
  return !value || /^system$/i.test(value) ? undefined : value;
};

/** The size of a step of `fontSizes` and the family of a role: what every recipe that draws text starts from. */
export const font = (theme: ResolvedTheme, size: string, role: FontRole = 'body'): Style => {
  const style: Style = { fontSize: px(theme, 'fontSizes', size) };
  const family = fontFamily(theme, role);
  if (family) style.fontFamily = family;
  return style;
};
