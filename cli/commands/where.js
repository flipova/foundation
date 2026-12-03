'use strict';
const path = require('node:path');

function run(ctx) {
  const w = (label, value) => process.stdout.write(`${label.padEnd(12)} ${value}\n`);
  w('package', ctx.packageRoot);
  w('version', ctx.version);
  w('project', ctx.projectRoot);
  w('registries', `${ctx.designDir}${ctx.adopted ? '  (adopted by this project)' : '  (node_modules)'}`);
  w(
    'artifacts',
    ctx.adopted
      ? `${path.join(ctx.outputRoot, 'theme')}  (owned by this project)`
      : `${path.join(ctx.outputRoot, 'src', 'theme')}  (+ src/providers/gluestack/ui/gluestack-ui-provider)`,
  );
  w('tool', path.join(ctx.packageRoot, 'cli', 'bin.js'));
  return 0;
}

module.exports = {
  name: 'where',
  group: 'diagnose',
  summary: 'Print the resolved paths: which registries are read and where the outputs go.',
  options: [],
  run,
};
