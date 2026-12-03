'use strict';
const GROUPS = [
  ['start', 'Start here'],
  ['setup', 'Set up a project'],
  ['design', 'Build the design system'],
  ['diagnose', 'Diagnose'],
];

function usage(commands) {
  const lines = [
    'flipova-design: the design toolchain of @flipova/foundation',
    '',
    '  npx flipova-design            open the visual editor (the one command to remember)',
    '  npx flipova-design <command>  run one command from a terminal or a script',
    '',
  ];
  for (const [group, title] of GROUPS) {
    lines.push(`${title}:`);
    for (const c of commands.filter((x) => x.group === group)) {
      lines.push(`  ${c.name.padEnd(10)} ${c.summary}`);
      for (const o of c.options) lines.push(`  ${''.padEnd(10)}   ${o.flag.padEnd(16)} ${o.summary}`);
    }
    lines.push('');
  }
  lines.push('help             print this text');
  lines.push('');
  lines.push('Registries: <project>/design/manifest.xml when the project adopted them, else the installed package.');
  return lines.join('\n');
}

module.exports = {
  name: 'help',
  group: 'start',
  summary: 'Print the commands and what each one does.',
  interactive: true,
  options: [],
  usage,
  run() {
    process.stdout.write(
      `${usage(
        require('./index')
          .all()
          .filter((c) => c.name !== 'help'),
      )}\n`,
    );
    return 0;
  },
};
