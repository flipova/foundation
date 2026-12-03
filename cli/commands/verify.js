'use strict';
const path = require('node:path');

module.exports = {
  name: 'verify',
  group: 'design',
  summary: 'Check that the committed canonical index matches the registries.',
  options: [],
  run: (ctx) =>
    require('../core/check').run({
      root: ctx.outputRoot,
      manifest: ctx.manifest,
      check: false,
      verifyCanonical: true,
      outFile: path.join(ctx.designDir, 'canonical.index.txt'),
    }),
};
