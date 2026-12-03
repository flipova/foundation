import path from 'node:path';
import { createRequire } from 'node:module';
import { defineConfig, transformWithOxc, type Plugin } from 'vite';

/**
 * The showroom renders the real components, from their sources, through react-native-web: same aliases as the unit
 * tests (vitest.config.ts), so what the tests render is what the page shows.
 * `npm run showroom:build` writes the site into website/static/showroom, which Docusaurus publishes under /showroom/.
 */
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
// tailwind.config.js reads DARK_MODE: the gluestack provider switches themes with a `dark` class, not the OS setting
process.env.DARK_MODE = 'class';

// @rn-primitives and friends ship JSX untouched in their .js/.mjs builds: their consumers' bundlers compile it.
const jsxInRnPrimitives: Plugin = {
  name: 'jsx-in-rn-primitives',
  enforce: 'pre',
  transform(code, id) {
    if (!/node_modules\/(@rn-primitives|@gluestack-ui|@react-native-aria|@legendapp|@gorhom)\/.*\.m?jsx?$/.test(id))
      return null;
    return transformWithOxc(code, id, { lang: 'jsx', jsx: { runtime: 'automatic' } } as never);
  },
};

export default defineConfig(({ command }) => ({
  root: __dirname,
  // published by Docusaurus under /foundation/showroom/ (website/static/showroom); served from / by `showroom:dev`
  base: process.env.SHOWROOM_BASE || (command === 'build' ? '/foundation/showroom/' : '/'),
  plugins: [jsxInRnPrimitives],
  define: {
    global: 'globalThis',
    __DEV__: JSON.stringify(false),
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
  resolve: {
    // the `.web.js` of a library is what a web bundler picks (see vitest.config.ts); the vendored `.web.tsx` stay out
    extensions: ['.web.mjs', '.web.js', '.web.jsx', '.tsx', '.ts', '.js', '.mjs', '.jsx', '.json'],
    alias: {
      'react-native': path.resolve(__dirname, 'react-native-web-shim.tsx'),
      'react-native-paper': 'react-native-paper/lib/module/index.js',
      'react-native-svg': path.resolve(root, 'test-support/react-native-svg.tsx'),
      'react-native-reanimated': path.resolve(root, 'test-support/reanimated.tsx'),
      '@legendapp/motion': path.resolve(root, 'test-support/legend-motion.tsx'),
      nativewind: path.resolve(root, 'test-support/nativewind.ts'),
      'react-native-safe-area-context': path.resolve(root, 'test-support/safe-area-context.tsx'),
    },
  },
  css: {
    postcss: {
      plugins: [
        require('tailwindcss')({ config: path.resolve(root, 'tailwind.config.js') }),
        require('autoprefixer')(),
      ],
    },
  },
  server: { fs: { allow: [root] } },
  build: {
    outDir: path.resolve(root, 'website/static/showroom'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
  },
}));
