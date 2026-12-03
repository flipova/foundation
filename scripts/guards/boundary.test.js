'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { check, importsOf } = require('./check-boundary');

/** builds a throwaway package tree: { 'src/ui/x.ts': 'source', ... } */
function tree(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'boundary-'));
  for (const [rel, src] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), src);
  }
  return root;
}
const rules = (files) => check(tree(files)).map((v) => `${v.rule}:${v.file}`);

const CLEAN = {
  'src/index.ts': "export * from './ui';\n",
  'src/theme/design-theme.ts': 'export const designTheme = {};\n',
  'src/contract/index.ts': "import { designTheme } from '../theme/design-theme';\nexport const x = designTheme;\n",
  'src/providers/types.ts': "import type { X } from '../contract';\n",
  'src/providers/provider.tsx': "import { y } from '../contract';\nimport type { A } from './types';\n",
  'src/providers/css-vars.ts': "import { vars } from 'nativewind';\n",
  'src/providers/flipova/index.tsx':
    "import { View } from 'react-native';\nimport React from 'react';\nimport { x } from '../../contract';\nimport { d } from '../types';\n",
  'src/providers/flipova/components/Button.tsx': "import { useResolvedTheme } from '../../provider';\n",
  'src/providers/paper/index.tsx':
    "import { Button } from 'react-native-paper';\nimport { x } from '../../contract';\nimport { d } from '../types';\n",
  'src/providers/reusables/index.tsx':
    "import { Switch } from '@rn-primitives/switch';\nimport { cssVarTables } from '../css-vars';\n",
  'src/providers/gluestack/index.tsx':
    "import { Button } from './ui/button';\nimport { cssVarTables } from '../css-vars';\n",
  'src/providers/gluestack/ui/button/index.tsx': "import { x } from '../gluestack-ui-provider';\n",
  'src/providers/tamagui/index.tsx': "import { createTamagui } from '@tamagui/core';\n",
  'src/ui/index.ts':
    "import { flipovaComponents } from '../providers/flipova';\nimport { useAdapter } from '../providers/provider';\n",
};

test('a tree that respects the layers is clean', () => assert.deepEqual(rules(CLEAN), []));

test('the real repository is clean', () => assert.deepEqual(check(path.resolve(__dirname, '..', '..')), []));

test('importing another @flipova package is refused', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/x.ts': "import { Layout } from '@flipova/frontend';\n" }), [
    'no-upward:src/ui/x.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/x.ts': "const a = require('@flipova/accounts/auth');\n" }), [
    'no-upward:src/ui/x.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/x.ts': "const a = await import('@flipova/app');\n" }), [
    'no-upward:src/ui/x.ts',
  ]);
});

test('frontend material under src/ is refused', () => {
  for (const d of ['layouts', 'sections', 'auth', 'mockups', 'effects', 'Screens'])
    assert.deepEqual(rules({ ...CLEAN, [`src/${d}/a.tsx`]: 'export {};\n' }), [`frontend-material:src/${d}`]);
});

test('layers: nothing imports a layer above it', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/theme/a.ts': "import '../contract';\n" }), ['layers:src/theme/a.ts']);
  assert.deepEqual(rules({ ...CLEAN, 'src/contract/a.ts': "import '../providers';\n" }), ['layers:src/contract/a.ts']);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/provider.tsx': "import '../ui';\n" }), [
    'layers:src/providers/provider.tsx',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/types.ts': "import './paper';\n" }), [
    'layers:src/providers/types.ts',
  ]);
});

test('layers: a provider does not import another provider, nor ui unless it is gluestack (apart from the generated variables)', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/paper/a.ts': "import '../tamagui';\n" }), [
    'layers:src/providers/paper/a.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/paper/a.ts': "import '../../ui/button';\n" }), [
    'layers:src/providers/paper/a.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/reusables/a.ts': "import '../../ui/button';\n" }), [
    'layers:src/providers/reusables/a.ts',
  ]);
});

test('an optional peer is imported only by its own provider', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/a.ts': "import 'react-native-paper';\n" }), ['optional-peer:src/ui/a.ts']);
  assert.deepEqual(rules({ ...CLEAN, 'src/index.ts': "export * from '@tamagui/core';\n" }), [
    'optional-peer:src/index.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/provider.tsx': "import '@rn-primitives/switch';\n" }), [
    'optional-peer:src/providers/provider.tsx',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/paper/a.ts': "import '@tamagui/core';\n" }), [
    'optional-peer:src/providers/paper/a.ts',
  ]);
});

test('comments are not imports; imports are found on the right line', () => {
  const src =
    "/* import x from '@flipova/frontend' */\n// import y from 'react-native-paper'\nimport z from '@flipova/app';\n";
  assert.deepEqual(
    importsOf(src).map((i) => [i.spec, i.line]),
    [['@flipova/app', 3]],
  );
  assert.deepEqual(
    rules({
      ...CLEAN,
      'src/ui/a.ts': "/**\n * const t = require('@flipova/foundation/tokens');\n */\nexport {};\n",
    }),
    [],
  );
});

test('leaving the package with a relative import is refused', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/a.ts': "import '../../../frontend/x';\n" }), [
    'outside-package:src/ui/a.ts',
  ]);
});

test('the flipova provider is built from react and react-native only', () => {
  assert.deepEqual(
    rules({ ...CLEAN, 'src/providers/flipova/components/X.tsx': "import { Box } from '@gluestack-ui/core';\n" }),
    ['flipova-pure:src/providers/flipova/components/X.tsx'],
  );
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/flipova/components/X.tsx': "import 'nativewind';\n" }), [
    'flipova-pure:src/providers/flipova/components/X.tsx',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/flipova/components/X.tsx': "import 'react-native-svg';\n" }), [
    'flipova-pure:src/providers/flipova/components/X.tsx',
  ]);
});

test('the unified ui reaches only the flipova provider; providers never import ui', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/ui/x.ts': "import '../providers/paper';\n" }), ['layers:src/ui/x.ts']);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/paper/x.ts': "import '../../ui';\n" }), [
    'layers:src/providers/paper/x.ts',
  ]);
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/flipova/x.ts': "import '../../ui';\n" }), [
    'layers:src/providers/flipova/x.ts',
  ]);
});

test('the gluestack catalogue is a provider-internal folder, not the unified ui', () => {
  assert.deepEqual(rules({ ...CLEAN, 'src/providers/gluestack/ui/button/b.tsx': "import '../../../paper';\n" }), [
    'layers:src/providers/gluestack/ui/button/b.tsx',
  ]);
});
