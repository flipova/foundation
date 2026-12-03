'use strict';
const path = require('node:path');

module.exports = {
  name: 'canonical',
  group: 'design',
  summary: 'Re-emit design/canonical.index.txt after the registries changed.',
  options: [],
  run: (ctx) =>
    require('../core/check').run({
      root: ctx.outputRoot,
      manifest: ctx.manifest,
      check: false,
      emitCanonical: true,
      outFile: path.join(ctx.designDir, 'canonical.index.txt'),
    }),
};
