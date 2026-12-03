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
