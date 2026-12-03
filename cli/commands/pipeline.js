'use strict';
const STEPS = ['gen', 'check', 'verify', 'lint'];

module.exports = {
  name: 'pipeline',
  group: 'design',
  summary: 'Run gen, check, verify and lint in turn; stop at the first failure.',
  options: [],
  run(ctx, args) {
    const { find } = require('./index');
    for (const step of STEPS) {
      const code = find(step).run(ctx, args);
      if (code !== 0) return code;
    }
    return 0;
  },
};
