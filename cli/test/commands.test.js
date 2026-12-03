'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const commands = require('../commands');
const { usage } = require('../commands/help');

const BIN = path.resolve(__dirname, '..', 'bin.js');
const run = (args, cwd = process.cwd()) => spawnSync(process.execPath, [BIN, ...args], { cwd, encoding: 'utf8' });
const app = () => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'cmd-')));
  fs.writeFileSync(path.join(root, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
  return root;
};

test('every command is described the same way, once', () => {
  const all = commands.all();
  const names = commands.names();
  assert.equal(new Set(names).size, names.length, 'a name or alias is used twice');
  for (const c of all) {
    assert.match(c.name, /^[a-z]+$/);
    assert.ok(['start', 'setup', 'design', 'diagnose'].includes(c.group), `${c.name}: unknown group ${c.group}`);
    assert.ok(c.summary.length > 10 && !c.summary.includes('—'), `${c.name}: a one-line summary`);
    assert.ok(Array.isArray(c.options));
    assert.equal(typeof c.run, 'function');
    for (const o of c.options) assert.ok(o.flag.startsWith('--') && o.summary, `${c.name} ${o.flag}`);
  }
  assert.equal(commands.find('inject').name, 'init');
  assert.equal(commands.find('nope'), null);
  assert.deepEqual(
    all.filter((c) => c.interactive).map((c) => c.name),
    ['gui', 'help'],
  );
});

test('help lists every command and its options, and nothing runs a server', () => {
  const text = usage(commands.all().filter((c) => c.name !== 'help'));
  for (const c of commands.all().filter((x) => x.name !== 'help')) {
    assert.ok(text.includes(c.name), c.name);
    for (const o of c.options) assert.ok(text.includes(o.flag), `${c.name} ${o.flag}`);
  }
  assert.match(text, /npx flipova-design {12}open the visual editor/);
  for (const a of [['help'], ['--help'], ['-h']]) {
    const r = run(a);
    assert.equal(r.status, 0, a.join(' '));
    assert.match(r.stdout, /the one command to remember/);
  }
});

test('without a command and without a terminal: usage and exit 2, never a server', () => {
  const r = run([]);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /npx flipova-design <command>/);
  assert.equal(r.stdout, '');
});

test('an unknown command lists the available ones', () => {
  const r = run(['nope']);
  assert.equal(r.status, 2);
  const m = /Available: (.+)/.exec(r.stderr);
  assert.deepEqual(m[1].split(', '), commands.names());
});

test('gui rejects a bad port before anything starts', () => {
  const root = app();
  const r = run(['gui', '--no-open', '--port', '99999'], root);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--port expects/);
});

test('flags alone mean the editor: a bad port is reported by gui', () => {
  const root = app();
  const r = run(['--port', 'abc', '--no-open'], root);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /--port expects/);
});

test('init writes the templates once and never overwrites; adopt refuses an existing design/', () => {
  const root = app();
  assert.equal(run(['init'], root).status, 0);
  for (const f of ['tailwind.config.js', 'postcss.config.js', 'globals.css']) {
    const want = fs.readFileSync(path.resolve(__dirname, '..', 'templates', `${f}.tpl`), 'utf8');
    assert.equal(fs.readFileSync(path.join(root, f), 'utf8'), want, f);
  }
  fs.writeFileSync(path.join(root, 'globals.css'), '/* mine */\n');
  const again = run(['init'], root);
  assert.match(again.stdout, /kept\s+: globals.css/);
  assert.equal(fs.readFileSync(path.join(root, 'globals.css'), 'utf8'), '/* mine */\n');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.scripts['design:pipeline'], 'flipova-design pipeline');

  assert.equal(run(['adopt'], root).status, 0);
  const second = run(['adopt'], root);
  assert.equal(second.status, 2);
  assert.match(second.stderr, /already exists/);
});

test('adopt then pipeline: a new app gets a working design system', () => {
  const root = app();
  assert.equal(run(['adopt'], root).status, 0);
  assert.equal(run(['gen'], root).status, 0);
  const r = run(['pipeline'], root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(fs.existsSync(path.join(root, 'theme', 'design-theme.ts')));
});
