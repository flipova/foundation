'use strict';
/**
 * `flipova-design doctor`: what goes wrong when installing a UI library that sits on React, React Native and native modules,
 * found before it is a crash. Run it from the app's root. Each problem says what is wrong and what to do about it; it exits 1
 * when something would break at run time, 0 otherwise (a warning is not a failure).
 */
const fs = require('fs');
const path = require('path');

const PACKAGE = path.resolve(__dirname, '..', '..', '..');

const readJson = (file) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
};
const parse = (v) => (String(v).match(/\d+/g) || []).slice(0, 3).map(Number);
const cmp = (a, b) => {
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0);
  return 0;
};
/** The two shapes of range this package declares: `>=a`, `>=a <b`, and `^a` for completeness. */
function satisfies(version, range) {
  return String(range)
    .split(/\s+/)
    .filter(Boolean)
    .every((part) => {
      if (part.startsWith('>=')) return cmp(version, part.slice(2)) >= 0;
      if (part.startsWith('<')) return cmp(version, part.slice(1)) < 0;
      if (part.startsWith('^'))
        return parse(version)[0] === parse(part.slice(1))[0] && cmp(version, part.slice(1)) >= 0;
      return true;
    });
}

/** Every copy of a package under node_modules (hoisted and nested), as distinct real paths. */
function copiesOf(root, name) {
  const found = new Set();
  const visit = (dir, depth) => {
    if (depth > 4 || !fs.existsSync(dir)) return;
    const own = path.join(dir, name, 'package.json');
    if (fs.existsSync(own)) found.add(fs.realpathSync(path.dirname(own)));
    for (const entry of fs.readdirSync(dir)) {
      if (entry.startsWith('.')) continue;
      const pkgDirs = entry.startsWith('@')
        ? fs.readdirSync(path.join(dir, entry)).map((n) => path.join(dir, entry, n))
        : [path.join(dir, entry)];
      for (const p of pkgDirs) visit(path.join(p, 'node_modules'), depth + 1);
    }
  };
  visit(path.join(root, 'node_modules'), 0);
  return [...found];
}
const versionAt = (dir) => (readJson(path.join(dir, 'package.json')) || {}).version;

/** What each provider needs the app to have installed (the foundation's optional peers), by sub-path. */
const PROVIDER_PEERS = {
  gluestack: [
    'nativewind',
    'react-native-reanimated',
    'react-native-gesture-handler',
    'react-native-safe-area-context',
    'react-native-svg',
  ],
  reusables: ['@rn-primitives/switch', 'nativewind'],
  paper: ['react-native-paper', 'react-native-safe-area-context'],
  tamagui: ['@tamagui/core'],
};
const PROVIDER_LIB = {
  gluestack: 'nativewind',
  reusables: '@rn-primitives/switch',
  paper: 'react-native-paper',
  tamagui: '@tamagui/core',
};
const SINGLE_COPY = [
  'react',
  'react-native',
  'react-native-reanimated',
  'react-native-gesture-handler',
  'react-native-svg',
  'react-native-safe-area-context',
  'react-native-web',
];

function diagnose(root, nodeVersion = process.versions.node) {
  const findings = [];
  const add = (level, title, fix) => findings.push({ level, title, fix });
  const foundation = readJson(path.join(PACKAGE, 'package.json'));
  const peers = foundation.peerDependencies || {};
  const app = readJson(path.join(root, 'package.json'));
  if (!app) return [{ level: 'fail', title: `no package.json in ${root}`, fix: 'run it from the root of your app' }];
  const declared = { ...(app.dependencies || {}), ...(app.devDependencies || {}) };

  if (cmp(nodeVersion, '20.0.0') < 0)
    add(
      'fail',
      `Node ${nodeVersion} is too old for the tooling (flipova-design needs 20 or later)`,
      'use Node 20 or later',
    );

  for (const name of SINGLE_COPY) {
    const copies = copiesOf(root, name);
    if (copies.length > 1)
      add(
        'fail',
        `${copies.length} copies of ${name} are installed (${copies.map((c) => path.relative(root, c)).join(', ')})`,
        `an app must have exactly one: run \`npm ls ${name}\`, align the versions, then \`npm dedupe\`${name === 'react' ? ' (this is the "Invalid hook call" error)' : ''}`,
      );
    const [first] = copies;
    const range = peers[name];
    if (first && range && !satisfies(versionAt(first), range))
      add(
        'fail',
        `${name} ${versionAt(first)} is outside the range ${range} that @flipova/foundation supports`,
        `install ${name} within ${range}`,
      );
  }

  for (const [provider, lib] of Object.entries(PROVIDER_LIB)) {
    if (!declared[lib]) continue;
    const missing = PROVIDER_PEERS[provider].filter((p) => !declared[p] && copiesOf(root, p).length === 0);
    if (missing.length)
      add(
        'fail',
        `${provider}: ${lib} is installed but ${missing.join(', ')} ${missing.length > 1 ? 'are' : 'is'} missing`,
        `npm install ${missing.join(' ')}`,
      );
  }

  const web = declared['react-native-web'];
  if (web && !declared['react-dom'])
    add('fail', 'react-native-web is installed without react-dom', 'npm install react-dom (same version as react)');
  if (web)
    add(
      'info',
      'web app: import from "@flipova/foundation/web", which is compiled for react-native-web and needs no alias',
      '',
    );
  else if (!declared['react-native'])
    add(
      'warn',
      'neither react-native nor react-native-web is installed',
      'install one of them: foundation renders React Native components',
    );

  if (!findings.some((f) => f.level === 'fail'))
    add('ok', 'one copy of React and of each native module, versions in range, peers present', '');
  return findings;
}

function run({ root = process.cwd(), out = process.stdout } = {}) {
  const findings = diagnose(root);
  const mark = { ok: '✔', info: 'ℹ', warn: '!', fail: '✖' };
  for (const f of findings) {
    out.write(`${mark[f.level]} ${f.title}\n`);
    if (f.fix) out.write(`    ${f.fix}\n`);
  }
  return findings.some((f) => f.level === 'fail') ? 1 : 0;
}

module.exports = { run, diagnose, satisfies };
