import { defineConfig } from 'vitest/config';
import { jsxInLibraries, webResolve } from './build/web';

export default defineConfig({
  plugins: [jsxInLibraries],
  define: { __DEV__: true },
  // React Native code is exercised through react-native-web: same components, a DOM to render into (see build/web.ts).
  resolve: webResolve('react-native-web'),
  test: {
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      // the code this package writes: the contract (recipes), the flipova provider, the unified ui. The vendored gluestack
      // catalogue is verified through the adapters, not line by line.
      include: [
        'components/contract/**',
        'components/providers/flipova/**',
        'components/ui/**',
        'components/providers/*.{ts,tsx}',
      ],
      exclude: ['**/*.test.{ts,tsx}', 'components/contract/types.ts'],
      reporter: ['text-summary'],
      // measured 94 / 86 / 88 / 96 when set: a drop below these fails `npm test`, a rise is a reason to raise them
      thresholds: { statements: 92, branches: 82, functions: 85, lines: 93 },
    },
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
