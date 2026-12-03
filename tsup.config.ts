import { defineConfig } from 'tsup';
import * as fs from 'fs';
import * as yaml from 'js-yaml';
import { esbuildReactNativeWeb, packageWebExtensions } from './build/web';

const yamlPlugin = {
  name: 'yaml',
  setup(build: any) {
    build.onLoad({ filter: /\.yaml$/ }, async (args: any) => {
      const text = await fs.promises.readFile(args.path, 'utf8');
      return {
        contents: JSON.stringify(yaml.load(text)),
        loader: 'json',
      };
    });
  },
};

// The maps point at the sources, which the package publishes (`components/`): copying them into every map doubled the package.
const noSourcesContent = (options: { sourcesContent?: boolean }) => {
  options.sourcesContent = false;
};

// Packages that must stay external (peer-resolved in the consumer's app)
// rather than bundled into dist.
const nativeExternal = [
  'react-native-safe-area-context',
  'react-native-reanimated',
  'react-native-gesture-handler',
  '@gorhom/bottom-sheet',
  '@react-native-community/datetimepicker',
  'expo',
  'expo-glass-effect',
  '@gluestack-ui/core',
  '@gluestack-ui/utils',
  '@gluestack/ui-next-adapter',
  'nativewind',
  'react-native-web',
  'react-native-svg',
  'react-aria',
  'react-stately',
  '@expo/html-elements',
  'tailwind-variants',
  '@legendapp/motion',
  'dom-helpers',
  // optional peers of the provider sub-paths: each adapter imports only its own library
  'react-native-paper',
  '@tamagui/core',
  '@rn-primitives/switch',
];

const sharedExternal = ['react', 'react-dom', 'react-native', ...nativeExternal];

export default defineConfig([
  // ── React Native Entry Point (builds for both native and web via React Native web) ──────────────────────────
  {
    entry: {
      index: 'src/index.ts',
      'ui/index': 'src/ui/index.ts',
      'contract/index': 'src/contract/index.ts',
      'providers/index': 'src/providers/index.ts',
      'providers/flipova/index': 'src/providers/flipova/index.tsx',
      'providers/gluestack/index': 'src/providers/gluestack/index.tsx',
      'providers/gluestack/ui/index': 'src/providers/gluestack/ui/index.ts',
      'providers/paper/index': 'src/providers/paper/index.tsx',
      'providers/tamagui/index': 'src/providers/tamagui/index.tsx',
      'providers/reusables/index': 'src/providers/reusables/index.tsx',
    },
    format: ['cjs', 'esm'],
    dts: true,
    sourcemap: true,
    clean: false, // `npm run build` empties dist/ first (two builds write into it)
    treeshake: { preset: 'recommended', moduleSideEffects: false },
    splitting: true,
    minify: false,
    external: sharedExternal,
    outDir: 'dist',
    esbuildPlugins: [yamlPlugin],
    esbuildOptions: noSourcesContent,
  },

  // ── Web build: the same sources compiled for the web ────────────────────────────────────────────────────────
  // `react-native` becomes `react-native-web` at build time and a component's `.web.tsx` variant wins over its native
  // file, so a web app (Vite, webpack, Next.js, SSR) imports `@flipova/foundation/web/...` with no alias, no Babel plugin
  // and no resolver setting. Only the entries that need nothing but react and react-native: the providers with a native
  // module (gluestack, paper, tamagui, reusables) are styled by the app's own toolchain and have no web build here.
  {
    entry: {
      index: 'src/index.ts',
      'ui/index': 'src/ui/index.ts',
      'contract/index': 'src/contract/index.ts',
      'providers/index': 'src/providers/index.ts',
      'providers/flipova/index': 'src/providers/flipova/index.tsx',
    },
    format: ['cjs', 'esm'],
    dts: false, // the types are those of the native build (same sources): see "exports" in package.json
    sourcemap: true,
    clean: false,
    treeshake: { preset: 'recommended', moduleSideEffects: false },
    splitting: true,
    minify: false,
    external: ['react', 'react-dom', 'react-native-web'],
    // tsup leaves every peer dependency alone before a plugin sees it: this one is rewritten by `reactNativeWeb`
    noExternal: ['react-native'],
    outDir: 'dist/web',
    esbuildPlugins: [yamlPlugin, esbuildReactNativeWeb],
    esbuildOptions(options) {
      noSourcesContent(options);
      options.resolveExtensions = packageWebExtensions;
    },
  },

  // ── Web build: the same sources compiled for the web ────────────────────────────────────────────────────────
  // `react-native` becomes `react-native-web` at build time and a component's `.web.tsx` variant wins over its native
  // file, so a web app (Vite, webpack, Next.js, SSR) imports `@flipova/foundation/web/...` with no alias, no Babel plugin
  // and no resolver setting. Only the entries that need nothing but react and react-native: the providers with a native
  // module (gluestack, paper, tamagui, reusables) are styled by the app's own toolchain and have no web build here.
  {
    entry: {
      index: 'index.ts',
      'ui/index': 'components/ui/index.ts',
      'contract/index': 'components/contract/index.ts',
      'providers/index': 'components/providers/index.ts',
      'providers/flipova/index': 'components/providers/flipova/index.tsx',
    },
    format: ['cjs', 'esm'],
    dts: false, // the types are those of the native build (same sources): see "exports" in package.json
    sourcemap: true,
    clean: false,
    treeshake: { preset: 'recommended', moduleSideEffects: false },
    splitting: true,
    minify: false,
    external: ['react', 'react-dom', 'react-native-web'],
    // tsup leaves every peer dependency alone before a plugin sees it: this one is rewritten by `reactNativeWeb`
    noExternal: ['react-native'],
    outDir: 'dist/web',
    esbuildPlugins: [yamlPlugin, esbuildReactNativeWeb],
    esbuildOptions(options) {
      options.resolveExtensions = packageWebExtensions;
    },
  },
]);
