import type { ResolvedTheme } from '../theme';
import type { AlertProps, FeedbackVariant, ToastProps } from '../types';
import { px, weight, type Style } from './util';

/** The registry colour a feedback variant stands for; a plain message (`default`) takes the brand colour. */
export function feedbackColor(variant: FeedbackVariant | 'default', t: ResolvedTheme): string {
  const c = t.colors;
  return { info: c.info, success: c.success, warning: c.warning, error: c.error, default: c.primary }[variant];
}

/** The mark inside the coloured badge: text glyphs, so that no icon library is needed. */
export const feedbackMark = (variant: FeedbackVariant | 'default'): string =>
  ({ info: 'i', success: '✓', warning: '!', error: '✕', default: '•' })[variant];

const luminance = (hex: string): number => {
  let d = hex.replace('#', '');
  if (d.length === 3) d = [...d].map((c) => c + c).join('');
  const n = parseInt(d.slice(0, 6), 16);
  const lin = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
};

/**
 * The mark on a coloured badge: white, the way a notification of a social app is, unless the colour is so light that white
 * falls under the 3:1 contrast WCAG asks of a graphic (then near-black).
 */
export function onColor(hex: string): string {
  return 1.05 / (luminance(hex) + 0.05) >= 3 ? '#ffffff' : '#111827';
}

/**
 * Alerts and toasts share one look: a solid card in the theme's own colour (no border, no transparent tint, no side
 * bar), and the variant is told by one coloured element, a round badge with a mark, the way a notification of a social app is.
 */
export interface FeedbackRecipe {
  container: Style;
  /** the row's text column */
  content: Style;
  title: Style;
  body: Style;
  /** the round, coloured badge */
  icon: Style;
  /** the mark inside the badge */
  glyph: Style;
  /** the colour of the badge: the variant's colour */
  accent: string;
}

function feedbackParts(variant: FeedbackVariant | 'default', t: ResolvedTheme) {
  const accent = feedbackColor(variant, t);
  const badge = px(t, 'spacing', '8');
  return {
    accent,
    content: { flex: 1, gap: px(t, 'spacing', '0.5') } as Style,
    icon: {
      width: badge,
      height: badge,
      borderRadius: badge / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: accent,
    } as Style,
    glyph: {
      color: onColor(accent),
      fontSize: px(t, 'fontSizes', 'sm'),
      fontWeight: weight(t, 'bold'),
      lineHeight: px(t, 'fontSizes', 'sm') + 2,
    } as Style,
  };
}

export function alertRecipe({ variant = 'info' }: AlertProps, t: ResolvedTheme): FeedbackRecipe {
  const c = t.colors;
  return {
    ...feedbackParts(variant, t),
    container: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: px(t, 'spacing', '3'),
      padding: px(t, 'spacing', '3'),
      borderRadius: px(t, 'radii', 'xl'),
      backgroundColor: c.muted,
    },
    title: { color: c.foreground, fontSize: px(t, 'fontSizes', 'sm'), fontWeight: weight(t, 'semibold') },
    body: { color: c.mutedForeground, fontSize: px(t, 'fontSizes', 'sm') },
  };
}

export function toastRecipe({ variant = 'default' }: ToastProps, t: ResolvedTheme): FeedbackRecipe {
  const c = t.colors;
  const sh = t.scale.shadows.lg;
  return {
    ...feedbackParts(variant, t),
    container: {
      minWidth: px(t, 'spacing', '40') + px(t, 'spacing', '24'),
      flexDirection: 'row',
      alignItems: 'center',
      gap: px(t, 'spacing', '3'),
      padding: px(t, 'spacing', '3'),
      borderRadius: px(t, 'radii', 'xl'),
      backgroundColor: c.popover,
      shadowColor: sh.color,
      shadowOffset: { width: sh.offsetX, height: sh.offsetY },
      shadowOpacity: sh.opacity,
      shadowRadius: sh.radius,
      elevation: sh.elevation,
    },
    title: { color: c.popoverForeground, fontSize: px(t, 'fontSizes', 'sm'), fontWeight: weight(t, 'semibold') },
    body: { color: c.mutedForeground, fontSize: px(t, 'fontSizes', 'sm') },
  };
}
