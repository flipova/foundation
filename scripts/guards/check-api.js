#!/usr/bin/env node
/**
 * Public API guard: the names every entry point of the package exports, read from its type declarations, against a
 * committed snapshot. A name that disappears is a breaking change; one that appears is an addition. Either way the snapshot
 * changes in the same commit as the code, so the change is seen in review (and a removal is a decision, not an accident).
 *
 *   node scripts/guards/check-api.js            check (needs dist/: `npm run build:only`)
 *   node scripts/guards/check-api.js --update   rewrite scripts/guards/api.snapshot.json
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '..', '..');
const snapshotFile = path.join(__dirname, 'api.snapshot.json');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const entries = Object.entries(pkg.exports)
  .map(([key, v]) => [key, v.require && v.require.types])
  .filter(([, types]) => types);
if (!entries.every(([, t]) => fs.existsSync(path.join(root, t)))) {
  console.error('api: dist/ is missing (npm run build:only)');
  process.exit(1);
}

const program = ts.createProgram(
  entries.map(([, t]) => path.join(root, t)),
  {
    allowJs: false,
    skipLibCheck: true,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2020,
    jsx: ts.JsxEmit.ReactJSX,
  },
);
const checker = program.getTypeChecker();
const current = {};
for (const [key, types] of entries) {
  const sf = program.getSourceFile(path.join(root, types));
  const mod = checker.getSymbolAtLocation(sf);
  const names = mod
    ? checker.getExportsOfModule(mod).map((s) => {
        const target = s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s;
        const isValue = !!(target.flags & ts.SymbolFlags.Value);
        return isValue ? s.name : `${s.name} (type)`;
      })
    : [];
  current[key] = names.sort();
}

if (process.argv.includes('--update')) {
  fs.writeFileSync(snapshotFile, JSON.stringify(current, null, 2) + '\n');
  console.log(`api: snapshot written (${Object.keys(current).length} entry points)`);
  process.exit(0);
}
if (!fs.existsSync(snapshotFile)) {
  console.error('api: no snapshot: node scripts/guards/check-api.js --update');
  process.exit(1);
}
const saved = JSON.parse(fs.readFileSync(snapshotFile, 'utf8'));
const problems = [];
for (const key of new Set([...Object.keys(saved), ...Object.keys(current)])) {
  const a = new Set(saved[key] || []);
  const b = new Set(current[key] || []);
  if (!saved[key]) problems.push(`${key}: new entry point (npm run api:update)`);
  else if (!current[key]) problems.push(`${key}: entry point removed (a breaking change)`);
  else {
    const removed = [...a].filter((n) => !b.has(n));
    const added = [...b].filter((n) => !a.has(n));
    if (removed.length) problems.push(`${key}: removed ${removed.join(', ')} (a breaking change)`);
    if (added.length) problems.push(`${key}: added ${added.join(', ')} (npm run api:update)`);
  }
}
if (problems.length) {
  console.error(
    `api: ${problems.length} difference(s) from scripts/guards/api.snapshot.json\n - ${problems.join('\n - ')}`,
  );
  process.exit(1);
}
console.log(`api: ${Object.keys(current).length} entry points match the snapshot`);
