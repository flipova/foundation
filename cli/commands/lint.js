'use strict';
module.exports = {
  name: 'lint',
  group: 'design',
  summary: 'Validate every registry file against the XSD.',
  options: [{ flag: '--verbose', summary: 'list every file checked' }],
  run: (ctx, args) =>
    require('../core/lint').run({
      schema: ctx.schema,
      manifest: ctx.manifest,
      dir: ctx.designDir,
      verbose: args.includes('--verbose') || args.includes('-v'),
    }),
};
