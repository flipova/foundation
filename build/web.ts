import path from 'node:path';
import { transformWithOxc, type Plugin } from 'vite';

/**
 * How React Native code is compiled for the web, in ONE place. Three tools do it (vitest for the tests, Vite for the
 * showroom, tsup for the package's `dist/web`) and they used to carry a copy of these rules each; they now import them, so a
 * change is made once and the three cannot drift apart.
 *
 *   - `react-native` is compiled to `react-native-web`;
 *   - a library's `.web.js` file is picked before its `.js` (what a web bundler does: gluestack's `findNodeHandle`, for
 *     one, throws on the native file with react-native-web 0.21);
 *   - libraries that ship JSX untouched get it compiled;
 *   - the modules that need a native runtime (animation, svg, safe areas, NativeWind) are replaced by the plain stand-ins of
 *     `build/stubs/` (views without animation): what the tests and the showroom verify is the component, not that runtime.
 */
const root = path.resolve(__dirname, '..');

/** Extensions tried in order by the test and showroom bundlers (the vendored `.web.tsx` stay out: the adapters load the JS ones). */
export const webExtensions = ['.web.mjs', '.web.js', '.web.jsx', '.tsx', '.ts', '.js', '.mjs', '.jsx', '.json'];

/** Extensions tried by the package build, where a component's own `.web.tsx` variant must win. */
export const packageWebExtensions = ['.web.tsx', '.web.ts', '.web.js', '.tsx', '.ts', '.js', '.json'];

/** The modules a test or the showroom cannot run for real, and what stands in for them. */
export const nativeStubs: Record<string, string> = {
  'react-native-svg': path.join(root, 'build/stubs/react-native-svg.tsx'),
  'react-native-reanimated': path.join(root, 'build/stubs/reanimated.tsx'),
  '@legendapp/motion': path.join(root, 'build/stubs/legend-motion.tsx'),
  nativewind: path.join(root, 'build/stubs/nativewind.ts'),
  'react-native-safe-area-context': path.join(root, 'build/stubs/safe-area-context.tsx'),
};

/** react-native-paper's CommonJS entry would `require('react-native')` behind the alias: take its ES build. */
export const paperEsm = 'react-native-paper/lib/module/index.js';

/** @rn-primitives and friends ship JSX untouched in their .js/.mjs builds: their consumers' bundlers compile it. */
export const jsxInLibraries: Plugin = {
  name: 'jsx-in-libraries',
  enforce: 'pre',
  transform(code, id) {
    if (!/node_modules\/(@rn-primitives|@gluestack-ui|@react-native-aria|@legendapp|@gorhom)\/.*\.m?jsx?$/.test(id))
      return null;
    return transformWithOxc(code, id, { lang: 'jsx', jsx: { runtime: 'automatic' } } as never);
  },
};

/** The Vite `resolve` of a bundler that compiles React Native for the web; `reactNative` is what `react-native` becomes. */
export const webResolve = (reactNative: string) => ({
  extensions: webExtensions,
  alias: { 'react-native': reactNative, 'react-native-paper': paperEsm, ...nativeStubs },
});

/** The esbuild plugin of the package build: `react-native` becomes `react-native-web`, left for the app to resolve. */
export const esbuildReactNativeWeb = {
  name: 'react-native-web',
  setup(build: { onResolve: (o: { filter: RegExp }, cb: () => { path: string; external: boolean }) => void }) {
    build.onResolve({ filter: /^react-native$/ }, () => ({ path: 'react-native-web', external: true }));
  },
};
