'use strict';
const fs = require('node:fs');
const path = require('node:path');

const TEMPLATES = path.join(__dirname, '..', 'templates');

// The registries and nothing else: the toolchain stays in the package, which is the whole point of the split.
const REGISTRY_FILES = [
  'manifest.xml',
  'schema.xsd',
  'tokens.xml',
  'themes.xml',
  // The emitted index of the registries: without it `verify` reports the copy as drifting, which is the opposite of
  // what adopting them should feel like.
  'canonical.index.txt',
];

const ADOPTED_OUTPUTS = {
  gluestackConfig: 'theme/config.ts',
  gluestackTokens: 'theme/tokens.js',
  designTheme: 'theme/design-theme.ts',
};

/**
 * Copy the registries into the project and point their outputs at the project.
 *
 * An app that adopts them owns its design system: it edits design/tokens.xml and design/themes.xml, runs the pipeline,
 * and gets its own theme/config.ts and theme/tokens.js instead of the package's. The package still provides the
 * components, the generator and every token it does not override.
 */
function run(ctx, args) {
  const force = args.includes('--force');
  if (fs.existsSync(ctx.projectDesign) && !force) {
    process.stderr.write(`A design directory already exists at ${ctx.projectDesign}.\n`);
    process.stderr.write('Nothing was copied. Remove it first, or pass --force to overwrite it.\n');
    return 2;
  }

  fs.mkdirSync(ctx.projectDesign, { recursive: true });
  const created = [];
  for (const file of REGISTRY_FILES) {
    const from = path.join(ctx.packageDesign, file);
    if (!fs.existsSync(from)) continue;
    fs.copyFileSync(from, path.join(ctx.projectDesign, file));
    created.push(`design/${file}`);
  }

  // The manifest keeps declaring the package's own outputs; a project that owns the registries must write its own
  // artifacts, so the paths are rewritten here rather than by hand afterwards.
  const manifestPath = path.join(ctx.projectDesign, 'manifest.xml');
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  const rewritten = manifest.replace(
    /<(gluestackConfig|gluestackTokens|designTheme)>[^<]*<\/\1>/g,
    (line, kind) => `<${kind}>${ADOPTED_OUTPUTS[kind]}</${kind}>`,
  );
  if (rewritten !== manifest) {
    fs.writeFileSync(manifestPath, rewritten, 'utf8');
    created.push('design/manifest.xml (outputs -> theme/)');
  }

  // The wiring the app-level files need, created only when missing for the same reason `init` never overwrites: these
  // are the app's files.
  fs.mkdirSync(path.join(ctx.projectRoot, 'theme'), { recursive: true });
  const providerPath = path.join(ctx.projectRoot, 'theme', 'provider.tsx');
  if (fs.existsSync(providerPath) && !force) created.push('theme/provider.tsx (kept)');
  else {
    fs.writeFileSync(providerPath, fs.readFileSync(path.join(TEMPLATES, 'theme-provider.tsx.tpl'), 'utf8'), 'utf8');
    created.push('theme/provider.tsx');
  }

  process.stdout.write(`Adopted the design registries into ${ctx.projectDesign}\n`);
  for (const what of created) process.stdout.write(`  created  : ${what}\n`);
  process.stdout.write('\nNext steps:\n');
  process.stdout.write('  1. edit design/tokens.xml and design/themes.xml - that is now your design system\n');
  process.stdout.write('     (or visually: npx flipova-design)\n');
  process.stdout.write('  2. npm run design:gen        -> theme/design-theme.ts + theme/config.ts + theme/tokens.js\n');
  process.stdout.write("  3. tailwind.config.js        -> require('./theme/tokens')\n");
  process.stdout.write('  4. wrap the app in <AppThemeProvider mode="system"> from ./theme/provider\n');
  process.stdout.write('  5. npm run design:verify     -> the registries are in step with the artifacts\n');
  return 0;
}

module.exports = {
  name: 'adopt',
  group: 'setup',
  summary: 'Copy the registries into the project: it then owns its design system.',
  options: [{ flag: '--force', summary: 'overwrite an existing design/ directory', destructive: true }],
  run,
  ADOPTED_OUTPUTS,
};
