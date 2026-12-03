'use strict';
module.exports = {
  name: 'check',
  group: 'design',
  summary: 'Apply the determinism rules of the manifest and validate the registries against the schema.',
  options: [
    { flag: '--list-rules', summary: 'print the rules and stop' },
    { flag: '--sync-version', summary: 'propagate the manifest version to every registry file' },
    { flag: '--verbose', summary: 'one line per rule' },
  ],
  run: (ctx, args) =>
    require('../core/check').run({
      root: ctx.outputRoot,
      manifest: ctx.manifest,
      schema: ctx.schema,
      check: true,
      listRules: args.includes('--list-rules'),
      syncVersion: args.includes('--sync-version'),
      verbose: args.includes('--verbose') || args.includes('-v'),
    }),
};
