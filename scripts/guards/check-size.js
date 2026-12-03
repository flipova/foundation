#!/usr/bin/env node
/**
 * Size guard: what an app pays for the package, bundled the way an app would (esbuild, minified, react and react-native-web
 * left to the app), against budgets. A budget that is exceeded is a regression to explain or a budget to raise on purpose, in
 * the same commit. Importing one component must stay close to the cost of that component, not of the whole library.
 *
 *   node scripts/guards/check-size.js          check (needs dist/: `npm run build:only`)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { buildSync } = require('esbuild');

const web = path.resolve(__dirname, '../../dist/web');
if (!fs.existsSync(web)) {
  console.error('size: dist/web is missing (npm run build:only)');
  process.exit(1);
}

/** [label, export, entry, budget in kB gzip] */
const BUDGETS = [
  ['one component (Button)', 'Button', 'ui/index.mjs', 5],
  ['one component and the provider (Button, FlipovaProvider)', 'Button, FlipovaProvider', 'index.mjs', 6],
  ['every component through the flipova adapter', 'flipova', 'providers/flipova/index.mjs', 14],
];
const problems = [];
const rows = [];
for (const [label, names, entry, budget] of BUDGETS) {
  const out = buildSync({
    stdin: { contents: `export { ${names} } from '${path.join(web, entry)}'`, resolveDir: web },
    bundle: true,
    minify: true,
    format: 'esm',
    write: false,
    treeShaking: true,
    external: ['react', 'react-dom', 'react-native-web', 'react/jsx-runtime'],
  }).outputFiles[0].contents;
  const gz = zlib.gzipSync(out).length / 1000;
  rows.push(`${label}: ${gz.toFixed(1)} kB gzip (budget ${budget})`);
  if (gz > budget) problems.push(`${label} is ${gz.toFixed(1)} kB gzip, over its budget of ${budget}`);
}
if (problems.length) {
  console.error(`size: ${problems.length} budget(s) exceeded\n - ${problems.join('\n - ')}`);
  process.exit(1);
}
console.log(`size: within budget\n  ${rows.join('\n  ')}`);
