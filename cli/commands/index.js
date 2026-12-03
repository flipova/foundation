'use strict';
/**
 * The commands of flipova-design, in one place. `bin.js` dispatches on it, `help` prints it, and the GUI lists and runs it,
 * so a command added here shows up everywhere. A command module exports:
 *
 *   name, aliases?    how it is typed
 *   group             start | setup | design | diagnose (the help sections and the GUI cards)
 *   summary           one line, what it does
 *   options           [{ flag, summary, destructive? }]: the only flags the GUI may pass
 *   interactive?      true for the commands that cannot run from the GUI (it is the GUI, or it prints help)
 *   run(ctx, args)    returns the exit code, or nothing when it keeps the process alive (gui)
 */
const ORDER = [
  'gui',
  'init',
  'adopt',
  'where',
  'doctor',
  'gen',
  'check',
  'verify',
  'canonical',
  'lint',
  'pipeline',
  'help',
];

/** @returns {Array<{name:string, aliases?:string[], group:string, summary:string, options:Array<{flag:string, summary:string, destructive?:boolean}>, interactive?:boolean, run:Function}>} */
const all = () => ORDER.map((n) => require(`./${n}`));
const find = (name) => all().find((c) => c.name === name || (c.aliases || []).includes(name)) || null;
const names = () => all().flatMap((c) => [c.name, ...(c.aliases || [])]);

module.exports = { all, find, names };
