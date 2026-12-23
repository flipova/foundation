#!/usr/bin/env node
/**
 * flipova-design: the design toolchain of @flipova/foundation. Node only, no dependency.
 *
 *   npx flipova-design                open the visual editor: documents, themes, preview and every command
 *   npx flipova-design <command>      run one command (terminal, script, CI): `npx flipova-design help`
 *
 * Without a command, a terminal opens the editor; a script or CI (no terminal) gets the usage and exit code 2, so
 * nothing ever starts a server unattended.
 */
'use strict';

const { context } = require('./context');
const commands = require('./commands');

function main(argv = process.argv.slice(2)) {
  let [command, ...args] = argv;

  if (command === '--help' || command === '-h') command = 'help';
  // `flipova-design --no-open` or `--port 4000`: the editor, with options
  if (command !== undefined && command.startsWith('--')) {
    args = [command, ...args];
    command = 'gui';
  }

  if (command === undefined) {
    if (process.stdout.isTTY && process.stdin.isTTY) command = 'gui';
    else {
      process.stderr.write(`${require('./commands/help').usage(commands.all().filter((c) => c.name !== 'help'))}\n`);
      return 2;
    }
  }

  const found = commands.find(command);
  if (!found) {
    process.stderr.write(`Unknown command: ${command}\nAvailable: ${commands.names().join(', ')}\n`);
    return 2;
  }
  return found.run(context(), args);
}

if (require.main === module) {
  const code = main();
  if (code !== undefined) process.exitCode = code;
}

module.exports = { main };
