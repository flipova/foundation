'use strict';
/**
 * What the GUI knows about the project besides the registries: where things are, whether they are healthy, and how to run a
 * command of the CLI on it. Every command goes through the same entry point as a terminal (`bin.js`), so the GUI cannot do
 * anything the command line cannot, and the registry in `commands/` decides what may be run and with which flags.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const commands = require('../commands');
const { diagnose } = require('../core/doctor');

const BIN = path.resolve(__dirname, '..', 'bin.js');
const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');
const TIMEOUT_MS = 120000;
const MAX_OUTPUT = 256 * 1024;

/** The commands as the GUI lists them: no function, only what the page needs. */
function commandList() {
  return commands
    .all()
    .filter((c) => !c.interactive)
    .map((c) => ({
      name: c.name,
      group: c.group,
      summary: c.summary,
      options: c.options.map((o) => ({ flag: o.flag, summary: o.summary, destructive: !!o.destructive })),
    }));
}

/** Run `flipova-design <command> <args>` in the project; resolves with { code, output, ms } and never rejects. */
function runCli(args, { cwd, timeout = TIMEOUT_MS } = {}) {
  return new Promise((resolve) => {
    const started = Date.now();
    let output = '';
    let truncated = false;
    let timedOut = false;
    const child = spawn(process.execPath, [BIN, ...args], {
      cwd,
      env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const take = (chunk) => {
      if (output.length >= MAX_OUTPUT) {
        truncated = true;
        return;
      }
      output += chunk.toString('utf8');
    };
    child.stdout.on('data', take);
    child.stderr.on('data', take);
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeout);
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ code: 1, output: `cannot start the command: ${e.message}`, ms: Date.now() - started });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      const note = timedOut ? `\n(stopped after ${timeout / 1000} s)` : truncated ? '\n(output truncated)' : '';
      resolve({
        code: timedOut ? 124 : (code ?? 1),
        output: `${output.trim()}${note}`.trim(),
        ms: Date.now() - started,
      });
    });
  });
}

/**
 * Validate a request to run a command: the command is one the GUI may run, every argument is one of its declared flags,
 * and a destructive flag was confirmed. Returns the argument list, or throws an Error with a message for the page.
 */
function checkRequest({ command, args = [], confirm = false }) {
  const found = typeof command === 'string' ? commands.find(command) : null;
  if (!found || found.interactive) throw new Error(`"${command}" cannot be run from here`);
  if (!Array.isArray(args) || args.length > 4 || args.some((a) => typeof a !== 'string'))
    throw new Error('arguments must be a short list of flags');
  const declared = new Map(found.options.map((o) => [o.flag, o]));
  for (const a of args) {
    const option = declared.get(a);
    if (!option) throw new Error(`${found.name} has no option "${a}"`);
    if (option.destructive && confirm !== true)
      throw new Error(`${found.name} ${a} overwrites files: confirm it first`);
  }
  return [found.name, ...args];
}

const exists = (...p) => fs.existsSync(path.join(...p));

/** Where things are, for the Project page. */
function projectInfo({ designDir, outputRoot, version }) {
  const adopted = exists(outputRoot, 'design', 'manifest.xml');
  const inPackage = path.resolve(outputRoot) === PACKAGE_ROOT;
  let scripts = [];
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(outputRoot, 'package.json'), 'utf8'));
    scripts = Object.keys(pkg.scripts || {}).filter((s) => s.startsWith('design:'));
  } catch {
    /* no package.json */
  }
  return {
    version,
    node: process.versions.node,
    packageRoot: PACKAGE_ROOT,
    projectRoot: outputRoot,
    designDir,
    adopted,
    inPackage,
    artifacts: adopted && !inPackage ? path.join(outputRoot, 'theme') : path.join(outputRoot, 'src', 'theme'),
    wiring: inPackage
      ? null
      : {
          'tailwind.config.js': exists(outputRoot, 'tailwind.config.js'),
          'postcss.config.js': exists(outputRoot, 'postcss.config.js'),
          'globals.css': exists(outputRoot, 'globals.css'),
          'theme/provider.tsx': exists(outputRoot, 'theme', 'provider.tsx'),
          'npm scripts (design:*)': scripts.length >= 7,
        },
  };
}

const FIRST_LINES = 6;
const summarise = (text) => text.split('\n').slice(0, FIRST_LINES).join('\n');

/**
 * The health of the project, from the files on disk: each line says what is wrong and which command fixes it.
 * The checks only read, so they run side by side.
 */
async function status({ outputRoot }) {
  const cwd = outputRoot;
  const [gen, check, verify, lint] = await Promise.all(
    ['gen --check', 'check', 'verify', 'lint'].map((c) => runCli(c.split(' '), { cwd })),
  );
  const line = (id, title, r, fix) => ({
    id,
    title,
    ok: r.code === 0,
    detail: r.code === 0 ? '' : summarise(r.output),
    fix: r.code === 0 ? '' : fix,
  });
  const environment = diagnose(outputRoot).filter((f) => f.level !== 'info');
  return {
    checks: [
      line(
        'registries',
        'Registries follow the rules and the schema',
        { code: check.code || lint.code, output: `${check.output}\n${lint.output}`.trim() },
        'Open Documents and fix the file named in the message',
      ),
      line('generated', 'Generated theme files are up to date', gen, 'Run gen (or Save in the header)'),
      line('canonical', 'Canonical index matches the registries', verify, 'Run canonical'),
    ],
    environment,
  };
}

module.exports = { commandList, runCli, checkRequest, projectInfo, status };
