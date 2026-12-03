'use client';
import React, { useEffect, useLayoutEffect } from 'react';
import { config, colors, variants } from './config';
import { OverlayProvider } from '@gluestack-ui/core/overlay/creator';
import { ToastProvider } from '@gluestack-ui/core/toast/creator';
import { setFlushStyles } from '@gluestack-ui/utils/nativewind-utils';
import { script } from './script';
import {
  useGluestackColors as useGluestackColorsHook,
  useCalendarTheme as useCalendarThemeHook,
} from './useGluestackColors';
import { ThemeContext, MountedThemeContext, resolveThemeId } from './theme-context';

// The same exports as index.tsx (the native file): a web bundler resolves THIS file instead of that one, so anything the
// adapter imports from here must exist here too (a test compares the two lists).
export { ThemeContext, MountedThemeContext, useMountedColors, useMountedTheme, resolveThemeId } from './theme-context';
export type { GluestackColors } from './useGluestackColors';
export const useGluestackColors = useGluestackColorsHook;
export const useCalendarTheme = useCalendarThemeHook;

export type ModeType = 'light' | 'dark' | 'system';

/** A light/dark pair declared in `design/themes.xml` (e.g. `spring`). */
export type ThemeVariant = keyof typeof variants | (string & {});

const variableStyleTagId = 'nativewind-style';
const createStyle = (styleTagId: string) => {
  const style = document.createElement('style');
  style.id = styleTagId;
  style.appendChild(document.createTextNode(''));
  return style;
};

export const useSafeLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/** The theme a provider is built from (see index.tsx): the `colors` and `config` the generated theme exports. */
export interface GluestackTheme {
  colors: Record<string, Record<string, string>>;
  config?: Record<string, unknown>;
  /** variant -> mode -> theme id, generated from the `variant` attribute. */
  variants?: Record<string, Record<string, string>>;
}

export interface GluestackUIProviderProps {
  mode?: ModeType;
  /** Which light/dark pair to mount (e.g. `spring`). Defaults to `default`. */
  variant?: ThemeVariant;
  children?: React.ReactNode;
}

/**
 * Build a provider around a theme: what lets an app own its design system (see index.tsx). On the web the variables are
 * CSS custom properties written to a <style> tag, and the light/dark pair is switched by a class on <html>.
 */
export function createGluestackUIProvider(theme: GluestackTheme) {
  const config = (theme.config ?? theme.colors) as Record<string, Record<string, string>>;
  const variants = theme.variants;
  const themeIds = Object.keys(config);
  return function ThemedProvider({ mode = 'light', variant, ...props }: GluestackUIProviderProps) {
    // Every declared theme gets a CSS block. The two default ids keep their historic
    // selectors (:root / .dark) so existing apps and Tailwind's dark: keep working;
    // any OTHER theme (a variant pair such as spring-light/spring-dark) is keyed on
    // [data-theme], which is emitted last so it wins over :root and .dark.
    const isDefaultId = (id: string) => id === 'light' || id === 'dark';
    let cssVariablesWithMode = ``;
    let variantCss = ``;
    themeIds.forEach((configKey) => {
      const cssVariables = Object.keys(config[configKey as keyof typeof config]).reduce((acc: string, curr: string) => {
        acc += `${curr}:${config[configKey as keyof typeof config][curr]}; `;
        return acc;
      }, '');
      if (isDefaultId(configKey)) {
        cssVariablesWithMode += configKey === 'dark' ? `\n .dark {\n ` : `\n:root {\n`;
        cssVariablesWithMode += `${cssVariables} \n}`;
      } else {
        variantCss += `\n[data-theme='${configKey}'] {\n${cssVariables} \n}`;
      }
    });
    cssVariablesWithMode += variantCss;

    setFlushStyles(cssVariablesWithMode);

    const handleMediaQuery = React.useCallback(
      (e: MediaQueryListEvent) => {
        const resolved = e.matches ? 'dark' : 'light';
        script(resolved, resolveThemeId(variants, variant, resolved), resolved);
      },
      [variant],
    );

    // The script keeps the light/dark class AND the variant class/attribute in step.
    const activeMode = mode === 'system' ? 'light' : mode;
    const themeId = resolveThemeId(variants, variant, activeMode);
    const modeClass = themeId === activeMode ? '' : themeId;
    const mountedTheme = React.useMemo(() => ({ themeId, themeIds }), [themeId]);

    useSafeLayoutEffect(() => {
      if (mode !== 'system') {
        const documentElement = document.documentElement;
        if (documentElement) {
          documentElement.setAttribute('data-theme', themeId);
          documentElement.classList.remove('light', 'dark', ...(modeClass ? [modeClass] : []));
          documentElement.classList.add(mode);
          if (modeClass) {
            documentElement.classList.add(modeClass);
          }
          documentElement.style.colorScheme = mode;
        }
      }
    }, [mode, themeId, modeClass]);

    useSafeLayoutEffect(() => {
      if (mode !== 'system') return;
      const media = window.matchMedia('(prefers-color-scheme: dark)');

      media.addListener(handleMediaQuery);

      return () => media.removeListener(handleMediaQuery);
    }, [handleMediaQuery]);

    useSafeLayoutEffect(() => {
      if (typeof window !== 'undefined') {
        const documentElement = document.documentElement;
        if (documentElement) {
          const head = documentElement.querySelector('head');
          let style = head?.querySelector(`[id='${variableStyleTagId}']`);
          if (!style) {
            style = createStyle(variableStyleTagId);
            style.innerHTML = cssVariablesWithMode;
            if (head) head.appendChild(style);
          }
        }
      }
    }, []);

    return (
      <>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `(${script.toString()})('${mode}', '${themeId}', '${modeClass}')`,
          }}
        />
        <ThemeContext.Provider value={theme.colors}>
          <MountedThemeContext.Provider value={mountedTheme}>
            <OverlayProvider>
              <ToastProvider>{props.children}</ToastProvider>
            </OverlayProvider>
          </MountedThemeContext.Provider>
        </ThemeContext.Provider>
      </>
    );
  };
}

export const GluestackUIProvider = createGluestackUIProvider({ colors, config, variants });
