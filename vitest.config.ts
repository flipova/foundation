import { defineConfig } from 'vitest/config';
import { jsxInLibraries, webResolve } from './build/web';

export default defineConfig({
  plugins: [jsxInLibraries],
  define: { __DEV__: true },
  // React Native code is exercised through react-native-web: same components, a DOM to render into (see build/web.ts).
  resolve: webResolve('react-native-web'),
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./build/vitest.setup.ts'],
    include: ['**/*.test.{ts,tsx}'],
    exclude: ['node_modules/**', 'dist/**', 'website/**'],
    passWithNoTests: true,
    server: {
      deps: {
        inline: [
          /nativewind/,
          /react-native-css-interop/,
          /react-native-paper/,
          /@tamagui/,
          /@rn-primitives/,
          /@legendapp/,
          /@gorhom/,
          /@react-native-aria/,
          /react-native-svg/,
          /@gluestack-ui/,
          /react-native-vector-icons/,
        ],
      },
    },
  },
});
