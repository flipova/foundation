#!/usr/bin/env node
/**
 * Dependency model guard: what the published package imports must be declared, and declared in the right place.
 *
 * React and React Native are the two libraries an app must have exactly ONE copy of (two copies of React are an
 * "Invalid hook call"; two copies of a native module are a crash or a silent split). So:
 *
 *   - `react` and `react-native` are required peers, never dependencies;
 *   - a library with a native module (or that the app configures itself: reanimated, gesture-handler, svg, safe-area,
 *     datetimepicker, react-native-web, nativewind, expo-*) is an optional peer, never a dependency;
 *   - nothing is both a dependency and a peer;
 *   - every bare module the built package (dist/) imports is declared (dependency or peer), and every optional peer is
 *     only reached through the sub-path that needs it: the root, /ui, /providers and /providers/flipova need nothing
 *     but react and react-native;
 *   - a dependency that no file of dist/ or of its type declarations imports is dead weight and fails the check.
 *
 *   node scripts/guards/check-deps.js          check (needs dist/: `npm run build`)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const dist = path.join(root, 'dist');
const deps = pkg.dependencies || {};
const peers = pkg.peerDependencies || {};
const optional = new Set(
  Object.keys(pkg.peerDependenciesMeta || {}).filter((n) => pkg.peerDependenciesMeta[n].optional),
);

const MUST_BE_PEER = [
  'react',
  'react-native',
  'react-native-web',
  'react-native-reanimated',
  'react-native-gesture-handler',
  'react-native-safe-area-context',
  'react-native-svg',
  '@react-native-community/datetimepicker',
  'nativewind',
  'expo',
  'expo-glass-effect',
];
/** What every consumer of the root entry points needs, and nothing else. */
const CORE = new Set(['react', 'react-native']);
/** Entry points that must stay free of every optional library. */
const CORE_ENTRIES = ['index.js', 'ui/index.js', 'providers/index.js', 'providers/flipova/index.js'];

/**
 * Dependencies the package never imports itself but its dependencies do, without declaring them (gluestack's packages).
 * Each one is here with its reason; the check below fails when a reason stops being true (the package is gone from the tree).
 */
const NEEDED_BY_A_DEPENDENCY = {
  clsx: '@gluestack-ui/utils imports it and does not declare it',
  'dom-helpers': '@gluestack-ui/utils imports it and does not declare it',
  'react-stately': '@gluestack-ui/core imports it and does not declare it',
  'tailwind-merge': '@gluestack-ui/utils imports it and does not declare it',
};
/** Optional peers that are required by another library the package loads, not imported by the package. */
const PEER_OF_A_LIBRARY = {
  expo: 'expo-glass-effect needs it',
  'react-native-web': '@gluestack-ui/core, nativewind and the web build (dist/web) need it on the web',
  'react-dom': 'react-native-web needs it, so does the web build (dist/web)',
};

const bare = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
const importsOf = (file) => {
  const out = new Set();
  const text = fs.readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(?:from\s*|require\(\s*|import\(\s*|import\s+)["']([^"']+)["']/g)) {
    const spec = m[1];
    if (!spec.startsWith('.') && !spec.startsWith('/') && !spec.startsWith('node:')) out.add(bare(spec));
  }
  return out;
};
const resolveLocal = (from, spec) => {
  const base = path.resolve(path.dirname(from), spec);
  for (const c of [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js'), path.join(base, 'index.mjs')]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
};
/** The bare modules an entry point reaches, following its relative imports. */
function reach(entry) {
  const seen = new Set();
  const found = new Set();
  const go = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/(?:from\s*|require\(\s*|import\(\s*|import\s+)["']([^"']+)["']/g)) {
      const spec = m[1];
      if (spec.startsWith('.')) {
        const next = resolveLocal(file, spec);
        if (next) go(next);
      } else if (!spec.startsWith('node:')) found.add(bare(spec));
    }
  };
  go(entry);
  return found;
}
function walk(dir, ext, acc = []) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p, ext, acc);
    else if (ext.test(f)) acc.push(p);
  }
  return acc;
}

const problems = [];
for (const n of MUST_BE_PEER)
  if (deps[n]) problems.push(`${n} is a dependency: it must be a peer (the app owns the one copy)`);
for (const n of Object.keys(deps)) if (peers[n]) problems.push(`${n} is both a dependency and a peer`);
for (const n of ['react', 'react-native']) {
  if (!peers[n]) problems.push(`${n} is not a peer dependency`);
  if (optional.has(n)) problems.push(`${n} must be a required peer, not an optional one`);
}

if (!fs.existsSync(dist)) {
  console.error('dist/ is missing: run `npm run build` first');
  process.exit(process.env.FLIPOVA_REQUIRE_DIST ? 1 : 0);
}

const used = new Set();
for (const f of walk(dist, /\.(js|mjs)$/)) for (const n of importsOf(f)) used.add(n);
const typed = new Set();
for (const f of walk(dist, /\.d\.(ts|mts)$/)) for (const n of importsOf(f)) typed.add(n);
for (const n of [...used, ...typed]) {
  if (n === pkg.name) continue;
  if (!deps[n] && !peers[n]) problems.push(`dist imports ${n}, declared neither as dependency nor as peer`);
}
for (const n of Object.keys(deps)) {
  if (used.has(n) || typed.has(n)) continue;
  if (NEEDED_BY_A_DEPENDENCY[n]) {
    if (!fs.existsSync(path.join(root, 'node_modules', n)))
      problems.push(`${n}: ${NEEDED_BY_A_DEPENDENCY[n]}, but it is not installed`);
    continue;
  }
  problems.push(`${n} is a dependency that nothing in dist/ imports (remove it, or it is dead weight for every app)`);
}
for (const n of optional) {
  if (used.has(n) || typed.has(n) || PEER_OF_A_LIBRARY[n]) continue;
  problems.push(`${n} is an optional peer that nothing in dist/ imports`);
}
for (const e of CORE_ENTRIES) {
  const file = path.join(dist, e);
  if (!fs.existsSync(file)) continue;
  for (const n of reach(file))
    if (!CORE.has(n)) problems.push(`dist/${e} reaches ${n}: the root entry points need only react and react-native`);
}

if (problems.length) {
  console.error(problems.map((p) => `✖ ${p}`).join('\n'));
  process.exit(1);
}
console.log(
  `dependency model: ${Object.keys(deps).length} dependencies, ${Object.keys(peers).length} peers (${optional.size} optional), every import of dist/ is declared`,
);
