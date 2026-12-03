'use strict';
const fs = require('node:fs');
const path = require('node:path');

const TEMPLATES = path.join(__dirname, '..', 'templates');
const template = (name) => fs.readFileSync(path.join(TEMPLATES, `${name}.tpl`), 'utf8');

const NPM_SCRIPTS = {
  'design:gen': 'flipova-design gen',
  'design:gen:check': 'flipova-design gen --check',
  'design:check': 'flipova-design check',
  'design:verify': 'flipova-design verify',
  'design:canonical': 'flipova-design canonical',
  'design:lint': 'flipova-design lint',
  'design:pipeline': 'flipova-design pipeline',
};

const INJECTED_FILES = ['tailwind.config.js', 'postcss.config.js', 'globals.css'];

function writeIfMissing(projectRoot, name, force, created, skipped) {
  const target = path.join(projectRoot, name);
  if (fs.existsSync(target) && !force) {
    skipped.push(name);
    return;
  }
  fs.writeFileSync(target, template(name), 'utf8');
  created.push(name);
}

function injectScripts(projectRoot, force, created, skipped) {
  const pkgPath = path.join(projectRoot, 'package.json');
  if (!fs.existsSync(pkgPath)) return 0;

  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  } catch (error) {
    process.stderr.write(`Cannot parse ${pkgPath}: ${error.message}\n`);
    return 2;
  }

  pkg.scripts = pkg.scripts || {};
  let changed = false;
  const added = [];
  const kept = [];

  for (const [name, command] of Object.entries(NPM_SCRIPTS)) {
    if (pkg.scripts[name] !== undefined && !force) {
      kept.push(name);
      continue;
    }
    if (pkg.scripts[name] !== command) changed = true;
    pkg.scripts[name] = command;
    added.push(name);
  }

  if (changed) fs.writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
  created.push(...added.map((name) => `package.json#scripts.${name}`));
  skipped.push(...kept.map((name) => `package.json#scripts.${name}`));
  return 0;
}

function run(ctx, args) {
  const force = args.includes('--force');
  const created = [];
  const skipped = [];

  for (const name of INJECTED_FILES) writeIfMissing(ctx.projectRoot, name, force, created, skipped);
  const code = injectScripts(ctx.projectRoot, force, created, skipped);
  if (code) return code;

  const artifacts = path.join(ctx.outputRoot, 'src', 'providers', 'gluestack', 'ui', 'gluestack-ui-provider');

  process.stdout.write(`Flipova Foundation ${ctx.version}\n`);
  process.stdout.write(
    `  registries : ${ctx.designDir}${ctx.adopted ? '  (project override)' : '  (from node_modules)'}\n`,
  );
  process.stdout.write(`  artifacts  : ${artifacts}\n`);
  for (const name of created) process.stdout.write(`  created    : ${name}\n`);
  for (const name of skipped) process.stdout.write(`  kept       : ${name}\n`);

  process.stdout.write('\nNext steps:\n');
  process.stdout.write('  1. npm install gluestack-ui\n');
  process.stdout.write('  2. wrap the app in <GluestackUIProvider mode="system"> from @flipova/foundation/ui\n');
  process.stdout.write('  3. npx flipova-design lint   # verify\n');
  return 0;
}

module.exports = {
  name: 'init',
  aliases: ['inject'],
  group: 'setup',
  summary: 'Add the app-level wiring (Tailwind, PostCSS, globals.css, npm scripts). Never overwrites.',
  options: [{ flag: '--force', summary: 'overwrite the files and scripts it injected earlier', destructive: true }],
  run,
  NPM_SCRIPTS,
};
