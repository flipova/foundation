import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Text } from 'react-native';
import * as native from './ui/gluestack-ui-provider/index';
import * as web from './ui/gluestack-ui-provider/index.web';

/**
 * A web bundler (Metro with web, webpack, Vite with the .web extensions) loads `index.web.tsx` in place of `index.tsx`.
 * The adapter imports from the provider folder, so the two files must export the same things: a name missing from the
 * web one is `undefined` at the call site, which is a crash on the web only, and invisible to every test that resolves
 * the native file.
 */
describe('gluestack provider: the web variant', () => {
  it('exports everything the native file does', () => {
    const missing = Object.keys(native).filter((k) => !(k in web));
    expect(missing).toEqual([]);
  });

  it('builds a provider around a theme, as the native one does', () => {
    expect(typeof web.createGluestackUIProvider).toBe('function');
    const Provider = web.createGluestackUIProvider({
      colors: { light: { '--primary': '1 2 3' }, dark: { '--primary': '4 5 6' } },
      config: { light: { '--primary': '1 2 3' }, dark: { '--primary': '4 5 6' } },
    });
    render(
      <Provider mode="dark">
        <Text>inside</Text>
      </Provider>,
    );
    expect(screen.getByText('inside')).toBeTruthy();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('publishes the mounted theme to the colour hooks', () => {
    const Provider = web.createGluestackUIProvider({ colors: { light: { '--primary': '1 2 3' } } });
    const Probe = () => {
      const theme = web.useMountedTheme();
      return <Text>{theme?.themeId}</Text>;
    };
    render(
      <Provider>
        <Probe />
      </Provider>,
    );
    expect(screen.getByText('light')).toBeTruthy();
  });
});
