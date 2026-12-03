#!/usr/bin/env node
/**
 * Consumer smoke test: install the packed tarball into a throwaway app, the way a user would, and use it. It needs the network
 * (npm install) and takes about half a minute, so it is run on demand and before a release, not in `npm test`.
 *
 *   node scripts/guards/check-consumer.js            (needs dist/: `npm run build`)
 *
 * It checks, with only react, react-dom and react-native-web installed (no alias, no plugin):
 *   - a Vite build of an app importing `@flipova/foundation/web/*` succeeds;
 *   - Node resolves the package as ESM and as CommonJS and server-renders a component, with no provider given;
 *   - TypeScript resolves the types under `moduleResolution` node10, node16 and bundler;
 *   - `flipova-design doctor` is happy.
 */
'use strict';
const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'flipova-consumer-'));
const sh = (cmd, args, cwd = dir) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const problems = [];
const step = (name, fn) => {
  try {
    fn();
    console.log(`✔ ${name}`);
  } catch (e) {
    problems.push(name);
    console.error(
      `✖ ${name}\n${String(e.stdout || e.stderr || e.message)
        .split('\n')
        .slice(0, 6)
        .join('\n')}`,
    );
  }
};

const tarball = sh('npm', ['pack', '--silent', '--pack-destination', dir], root).trim().split('\n').pop();
fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
fs.writeFileSync(path.join(dir, 'index.html'), '<div id="r"></div><script type="module" src="/main.jsx"></script>');
fs.writeFileSync(
  path.join(dir, 'main.jsx'),
  `import React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, FlipovaProvider } from '@flipova/foundation/web';
createRoot(document.getElementById('r')).render(<FlipovaProvider mode="dark"><Button>Hello web</Button></FlipovaProvider>);
`,
);
fs.writeFileSync(
  path.join(dir, 'ssr.mjs'),
  `import React from 'react';
import { renderToString } from 'react-dom/server';
import { createRequire } from 'node:module';
import { Button, FlipovaProvider } from '@flipova/foundation/web';
const cjs = createRequire(import.meta.url)('@flipova/foundation/web');
for (const lib of [{ Button, FlipovaProvider }, cjs]) {
  const html = renderToString(React.createElement(lib.FlipovaProvider, null, React.createElement(lib.Button, null, 'Hello ssr')));
  if (!html.includes('Hello ssr')) throw new Error('no markup');
}
`,
);
fs.writeFileSync(
  path.join(dir, 'types.ts'),
  `import { Button } from '@flipova/foundation/web/ui';\nimport { FlipovaProvider } from '@flipova/foundation';\nexport const x = [Button, FlipovaProvider];\n`,
);

step('install the tarball with react, react-dom, react-native-web, vite, typescript 5', () =>
  sh('npm', [
    'install',
    '--silent',
    '--no-audit',
    '--no-fund',
    path.join(dir, tarball),
    'react@19',
    'react-dom@19',
    'react-native-web@0.21',
    'react-native@0.88',
    'vite',
    'typescript@5',
    '@types/react@19',
  ]),
);
step('a Vite build succeeds with no alias', () => sh('npx', ['vite', 'build']));
step('Node resolves the package as ESM and CommonJS and server-renders', () => sh('node', ['ssr.mjs']));
for (const resolution of ['node10', 'node16', 'bundler']) {
  step(`TypeScript resolves the types (${resolution})`, () =>
    sh('npx', [
      'tsc',
      '--noEmit',
      '--skipLibCheck',
      '--jsx',
      'react-jsx',
      '--strict',
      '--target',
      'es2020',
      '--module',
      resolution === 'node16' ? 'node16' : 'esnext',
      '--moduleResolution',
      resolution,
      'types.ts',
    ]),
  );
}
step('flipova-design doctor is happy', () => {
  const r = spawnSync('npx', ['flipova-design', 'doctor'], { cwd: dir, encoding: 'utf8' });
  if (r.status !== 0) throw Object.assign(new Error(r.stdout), { stderr: r.stdout });
});

fs.rmSync(dir, { recursive: true, force: true });
if (problems.length) {
  console.error(`consumer: ${problems.length} step(s) failed`);
  process.exit(1);
}
console.log('consumer: the packed package installs and works in a throwaway app');
