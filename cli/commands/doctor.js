'use strict';
module.exports = {
  name: 'doctor',
  group: 'diagnose',
  summary: 'Check the install: one copy of React and of each native module, versions, peers.',
  options: [],
  run: (ctx) => require('../core/doctor').run({ root: ctx.projectRoot }),
};
