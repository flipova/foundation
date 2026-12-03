'use strict';
const { context } = require('../context');

function run(ctx, args) {
  const at = args.indexOf('--port');
  const port = at >= 0 ? Number(args[at + 1]) : 0;
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    process.stderr.write('--port expects a number between 0 and 65535\n');
    return 2;
  }
  if (!ctx.adopted && !process.env.FOUNDATION_DESIGN_DIR) {
    process.stdout.write(
      'This project has not adopted the design registries yet: adopting the neutral starter first.\n',
    );
    const code = require('./adopt').run(ctx, []);
    if (code !== 0) return code;
    ctx = context();
    // a project that has just adopted the registries has no generated theme yet: write it, so the editor opens on a working setup
    const generated = require('./gen').run(ctx, []);
    if (generated !== 0) return generated;
  }
  require('../gui/server')
    .start({ designDir: ctx.designDir, outputRoot: ctx.outputRoot, port })
    .then(({ url, close }) => {
      if (!args.includes('--no-open')) require('../gui/open-browser').openBrowser(url);
      process.stdout.write('Press Ctrl+C to stop.\n');
      process.once('SIGINT', () => close().then(() => process.exit(0)));
    })
    .catch((e) => {
      process.stderr.write(`gui: ${e.message}\n`);
      process.exitCode = 1;
    });
  return undefined;
}

module.exports = {
  name: 'gui',
  group: 'start',
  summary: 'Open the visual editor: documents, themes, preview and every command below. The default.',
  interactive: true,
  options: [
    { flag: '--port N', summary: 'listen on this port (default: a free one)' },
    { flag: '--no-open', summary: 'print the address, do not open the browser' },
  ],
  run,
};
