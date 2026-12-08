import type { ResolvedTheme } from '../theme';
import { font, type Style } from './util';

export function linkRecipe(t: ResolvedTheme): Style {
  return { color: t.colors.primary, ...font(t, 'md'), textDecorationLine: 'underline' };
}
