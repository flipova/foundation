'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { diagnose, satisfies } = require('../core/doctor');

const app = (deps, installed) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'doctor-'));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ dependencies: deps }));
  for (const [dir, version] of Object.entries(installed)) {
    const d = path.join(root, 'node_modules', dir);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'package.json'), JSON.stringify({ name: path.basename(dir), version }));
  }
  return root;
};
const fails = (f) => f.filter((x) => x.level === 'fail').map((x) => x.title);

test('ranges: the two shapes this package declares', () => {
  assert.ok(satisfies('19.3.0', '>=19.0.0 <20'));
  assert.ok(!satisfies('18.3.1', '>=19.0.0 <20'));
  assert.ok(!satisfies('20.0.0', '>=19.0.0 <20'));
  assert.ok(satisfies('0.88.1', '>=0.78.0'));
});

test('a clean install passes', () => {
  const root = app({ react: '^19', 'react-native': '^0.88' }, { react: '19.3.0', 'react-native': '0.88.1' });
  assert.deepStrictEqual(fails(diagnose(root)), []);
});

test('two copies of react are found, with the "Invalid hook call" hint', () => {
  const root = app({ react: '^19' }, { react: '19.3.0', 'some-lib/node_modules/react': '19.3.0' });
  const f = diagnose(root);
  assert.match(fails(f)[0], /2 copies of react/);
  assert.match(f.find((x) => x.level === 'fail').fix, /Invalid hook call/);
});

test('a version outside the supported range is named', () => {
  const root = app({ react: '^18' }, { react: '18.3.1' });
  assert.match(fails(diagnose(root))[0], /react 18\.3\.1 is outside the range >=19\.0\.0 <20/);
});

test('a provider library without its peers says which to install', () => {
  const root = app({ 'react-native-paper': '^5', react: '^19' }, { react: '19.3.0', 'react-native-paper': '5.0.0' });
  const f = diagnose(root);
  assert.match(
    fails(f).join(' '),
    /paper: react-native-paper is installed but react-native-safe-area-context is missing/,
  );
});

test('react-native-web without react-dom, and an old Node, fail', () => {
  const root = app({ 'react-native-web': '^0.21', react: '^19' }, { react: '19.3.0', 'react-native-web': '0.21.4' });
  assert.match(fails(diagnose(root, '18.19.0')).join(' '), /Node 18\.19\.0 is too old/);
  assert.match(fails(diagnose(root)).join(' '), /react-native-web is installed without react-dom/);
});
