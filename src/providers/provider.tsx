import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { Platform, useColorScheme } from 'react-native';
import {
  UI_NAMES,
  defaultRegistry,
  resolveTheme,
  themeIdFor,
  type Mode,
  type ResolvedTheme,
  type ThemeRegistry,
} from '../contract';
import { warnOnce } from '../contract/dev';
import type { ProviderAdapter } from './types';

type ComponentErrorHandler = (name: string, provider: string, error: unknown) => void;

interface Ctx {
  adapter: ProviderAdapter | null;
  theme: ResolvedTheme;
  onComponentError: ComponentErrorHandler;
}

const FlipovaContext = createContext<Ctx | null>(null);

export interface FlipovaProviderProps {
  /**
   * The component library to render with (`gluestack`, `reusables`, `paper` or `tamagui` adapter, each from its own
   * sub-path). Components the library lacks are served by the flipova provider, which is also what is used when this is
   * omitted: no adapter needs importing to use flipova's own components, and an app only bundles the ones it imports.
   */
  adapter?: ProviderAdapter;
  mode?: Mode | 'system';
  /** Light/dark pair declared in the registry's themes (the `default` pair when omitted). */
  variant?: string;
  /**
   * The app's own themes: the `design-theme.ts` that `npx flipova-design gen` writes in the project. When omitted the
   * neutral light/dark starter bundled with the package is used.
   */
  theme?: ThemeRegistry;
  /**
   * Called when a component of the chosen library throws: the flipova component is drawn in its place and the app goes on.
   * Use it to report the error; in development it is also logged.
   */
  onComponentError?: (name: string, provider: string, error: unknown) => void;
  /** Log (in development) each component the chosen library lacks and flipova serves, once. Off by default: it can be many. */
  warnOnFallback?: boolean;
  children?: React.ReactNode;
}

/**
 * Mounts one adapter with one theme. Colours, radii, spacings and type sizes come from the registry whatever the
 * adapter, which is what keeps the design identical across libraries.
 */
export function FlipovaProvider({
  adapter,
  mode = 'light',
  variant,
  theme: registry = defaultRegistry,
  onComponentError,
  warnOnFallback,
  children,
}: FlipovaProviderProps) {
  const system = useColorScheme();
  const resolvedMode: Mode = mode === 'system' ? (system === 'dark' ? 'dark' : 'light') : mode;
  const theme = useMemo(
    () => ({ ...resolveTheme(themeIdFor(variant, resolvedMode, registry), registry), platform: Platform.OS }),
    [variant, resolvedMode, registry],
  );
  const report = useMemo<ComponentErrorHandler>(
    () => (name, provider, error) => {
      warnOnce(
        `error:${provider}:${name}`,
        `${provider}'s ${name} threw, flipova's ${name} is drawn instead: ${error instanceof Error ? error.message : String(error)}`,
      );
      onComponentError?.(name, provider, error);
    },
    [onComponentError],
  );
  const value = useMemo(
    () => ({ adapter: adapter ?? null, theme, onComponentError: report }),
    [adapter, theme, report],
  );
  useEffect(() => {
    if (!warnOnFallback || !adapter || adapter.name === 'flipova') return;
    const lacking = UI_NAMES.filter((n) => !adapter.components[n]);
    if (lacking.length)
      warnOnce(
        `fallback:${adapter.name}`,
        `${adapter.name} lacks ${lacking.length} component(s), flipova serves them: ${lacking.join(', ')}`,
      );
  }, [adapter, warnOnFallback]);
  return (
    <FlipovaContext.Provider value={value}>
      {adapter ? (
        <adapter.Provider theme={theme} registry={registry}>
          {children}
        </adapter.Provider>
      ) : (
        children
      )}
    </FlipovaContext.Provider>
  );
}

let fallbackTheme: ResolvedTheme | undefined;

/**
 * The resolved theme in use (hex colours, numeric scales). Outside a <FlipovaProvider> it is the light theme of the
 * bundled registry, so a component never renders without a design.
 */
export function useResolvedTheme(): ResolvedTheme {
  const ctx = useContext(FlipovaContext);
  if (ctx) return ctx.theme;
  if (!fallbackTheme) {
    // The bundled registry is checked in tests. Keep custom registry validation out of standalone components.
    const id = themeIdFor(undefined, 'light');
    const { mode, variant, colors } = defaultRegistry.themes[id];
    fallbackTheme = {
      id,
      mode,
      variant,
      colors: colors as ResolvedTheme['colors'],
      scale: defaultRegistry.scale,
      platform: Platform.OS,
    };
  }
  return fallbackTheme;
}

const noop: ComponentErrorHandler = (name, provider, error) =>
  warnOnce(`error:${provider}:${name}`, `${name} threw: ${error instanceof Error ? error.message : String(error)}`);

/** Where a component reports what its library's version threw (see <FlipovaProvider onComponentError>). */
export const useOnComponentError = (): ComponentErrorHandler => useContext(FlipovaContext)?.onComponentError ?? noop;

/** The mounted adapter, or null when no <FlipovaProvider> is above. */
export const useAdapter = (): ProviderAdapter | null => useContext(FlipovaContext)?.adapter ?? null;

/** Which provider is mounted (`flipova` when none is). */
export const useProviderName = () => useAdapter()?.name ?? 'flipova';
