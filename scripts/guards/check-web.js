#!/usr/bin/env node
/**
 * Web build guard (dist/web): the package compiled for the web must stand on its own.
 *
 *   1. no file of dist/web imports `react-native` (it is compiled to `react-native-web`), and the only bare modules it
 *      reaches are react, react/jsx-runtime and react-native-web;
 *   2. it renders: the CommonJS and the ES module builds both server-render a component, while a resolver hook makes any
 *      `require('react-native')` throw, which is what an app without an alias would see.
 *
 *   node scripts/guards/check-web.js          check (needs dist/: `npm run build`)
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { pathToFileURL } = require('node:url');

const root = path.resolve(__dirname, '..', '..');
const web = path.join(root, 'dist/web');
const ALLOWED = new Set(['react', 'react-native-web']);
const problems = [];

if (!fs.existsSync(web)) {
  console.error('web build: dist/web is missing (npm run build)');
  process.exit(1);
}

const bare = (spec) => (spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
const files = fs.readdirSync(web, { recursive: true }).filter((f) => /\.(m?js)$/.test(f));
for (const f of files) {
  const text = fs.readFileSync(path.join(web, f), 'utf8');
  for (const m of text.matchAll(/(?:from\s*|require\(\s*|import\(\s*|import\s+)["']([^"']+)["']/g)) {
    const spec = m[1];
    if (spec.startsWith('.') || spec.startsWith('node:')) continue;
    if (!ALLOWED.has(bare(spec))) problems.push(`dist/web/${f} imports "${spec}"`);
  }
}

const original = Module._resolveFilename;
Module._resolveFilename = function (request, ...rest) {
  if (request === 'react-native') throw new Error('the web build asked for react-native');
  return original.call(this, request, ...rest);
};

const React = require('react');
const { renderToString } = require('react-dom/server');
const html = (ui, providers, adapter, label) => {
  const out = renderToString(
    React.createElement(providers.FlipovaProvider, { adapter }, React.createElement(ui.Button, null, label)),
  );
  if (!out.includes(label)) problems.push(`the server render lacks "${label}"`);
};

(async () => {
  try {
    html(
      require(path.join(web, 'ui/index.js')),
      require(path.join(web, 'providers/index.js')),
      require(path.join(web, 'providers/flipova/index.js')).flipova,
      'Save (cjs)',
    );
    const esm = (p) => import(pathToFileURL(path.join(web, p)).href);
    html(
      await esm('ui/index.mjs'),
      await esm('providers/index.mjs'),
      (await esm('providers/flipova/index.mjs')).flipova,
      'Save (esm)',
    );
  } catch (e) {
    problems.push(`cannot render: ${e.message}`);
  }
  if (problems.length) {
    console.error(`web build: ${problems.length} problem(s)\n - ${problems.join('\n - ')}`);
    process.exit(1);
  }
  console.log(
    `web build: ${files.length} files, only react and react-native-web imported, renders as CommonJS and ES module`,
  );
})();
