import path from 'node:path';
import { createRequire } from 'node:module';
import { defineConfig } from 'vite';
import { jsxInLibraries, webResolve } from '../build/web';

/**
 * The showroom renders the real components, from their sources, through react-native-web: same aliases as the unit
 * tests (vitest.config.ts), so what the tests render is what the page shows.
 * `npm run showroom:build` writes the site into website/static/showroom, which Docusaurus publishes under /showroom/.
 */
const root = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
// tailwind.config.js reads DARK_MODE: the gluestack provider switches themes with a `dark` class, not the OS setting
process.env.DARK_MODE = 'class';

export default defineConfig(({ command }) => ({
  root: __dirname,
  // published by Docusaurus under /foundation/showroom/ (website/static/showroom); served from / by `showroom:dev`
  base: process.env.SHOWROOM_BASE || (command === 'build' ? '/foundation/showroom/' : '/'),
  plugins: [jsxInLibraries],
  define: {
    global: 'globalThis',
    __DEV__: JSON.stringify(false),
    'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV || 'production'),
  },
  // the rules shared with the tests and the package build (build/web.ts); `react-native` goes through the showroom's shim,
  // which is react-native-web plus the className bridge
  resolve: webResolve(path.resolve(__dirname, 'react-native-web-shim.tsx')),
  css: {
    postcss: {
      plugins: [
        require('tailwindcss')({ config: path.resolve(__dirname, 'tailwind.config.js') }),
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
