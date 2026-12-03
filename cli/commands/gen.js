'use strict';
module.exports = {
  name: 'gen',
  group: 'design',
  summary: 'Compile tokens.xml and themes.xml into the theme files the components and Tailwind read.',
  options: [
    { flag: '--check', summary: 'write nothing; fail when a generated file is out of date' },
    { flag: '--list', summary: 'print the files it would write' },
  ],
  run: (ctx, args) =>
    require('../core/generate').run({
      root: ctx.outputRoot,
      manifest: ctx.manifest,
      check: args.includes('--check'),
      list: args.includes('--list'),
    }),
};
