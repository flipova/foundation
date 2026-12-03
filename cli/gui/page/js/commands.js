// The Commands page: every flipova-design command, with its options, and what each run printed.
import { h, say, duration } from './dom.js';
import { api } from './api.js';
import { app } from './store.js';
import { save } from './actions.js';

const GROUPS = [
  ['setup', 'Set up a project'],
  ['design', 'Build the design system'],
  ['diagnose', 'Diagnose'],
];

export async function loadCommands() {
  if (!app.commands) app.commands = (await api('/api/commands')).commands;
}

/** Run one command on the project, as a terminal would. Resolves with the run, or null when it was refused. */
export async function runCommand(name, args = [], confirmed = false) {
  if (app.running) {
    say(`"${app.running}" is still running`);
    return null;
  }
  app.running = [name, ...args].join(' ');
  app.render();
  try {
    const run = await api('/api/run', { command: name, args, confirm: confirmed });
    app.runs.unshift(run);
    app.S = run.state;
    app.status = null;
    say(run.ok ? `${run.command}: done` : `${run.command}: failed (exit ${run.code})`);
    return run;
  } catch (e) {
    say(e.message);
    return null;
  } finally {
    app.running = null;
    app.render();
  }
}

function commandRow(c) {
  const boxes = c.options
    .filter((o) => !o.flag.includes(' '))
    .map((o) =>
      h(
        'label',
        { class: `opt${o.destructive ? ' danger' : ''}`, title: o.summary },
        h('input', { type: 'checkbox', 'data-flag': o.flag }),
        h('code', {}, o.flag),
        h('span', {}, o.summary),
      ),
    );
  const row = h('div', { class: 'cmd' });
  const run = h(
    'button',
    {
      class: 'primary',
      disabled: !!app.running,
      onclick: () => {
        const flags = [...row.querySelectorAll('input[data-flag]:checked')].map((i) => i.dataset.flag);
        const destructive = c.options.some((o) => o.destructive && flags.includes(o.flag));
        if (destructive && !confirm(`${c.name} ${flags.join(' ')} overwrites files in your project. Continue?`)) return;
        runCommand(c.name, flags, destructive);
      },
    },
    app.running === c.name ? 'Running…' : 'Run',
  );
  row.append(
    h('div', { class: 'cmd-main' }, h('code', { class: 'cmd-name' }, c.name), h('p', {}, c.summary), boxes),
    run,
  );
  return row;
}

function outputCard() {
  const card = h('section', { class: 'card' }, h('h2', {}, 'Output'));
  if (!app.runs.length) {
    card.append(h('p', { class: 'mute' }, 'Run a command and what it prints appears here.'));
    return card;
  }
  app.runs.forEach((r, i) =>
    card.append(
      h(
        'details',
        { class: 'run', open: i === 0 || undefined },
        h(
          'summary',
          {},
          h('span', { class: r.ok ? 'okc' : 'err' }, r.ok ? '✓' : '✗'),
          h('code', {}, ` flipova-design ${r.command}`),
          h('span', { class: 'mute' }, `  ${duration(r.ms)}${r.ok ? '' : `, exit ${r.code}`}`),
        ),
        h('pre', {}, r.output || '(no output)'),
      ),
    ),
  );
  return card;
}

export async function viewCommands(el) {
  await loadCommands();
  if (app.S.dirty)
    el.append(
      h(
        'div',
        { class: 'banner warn' },
        h('span', {}, 'Commands read the files on disk. You have unsaved changes, which they do not see yet.'),
        h('button', { onclick: save }, 'Save now'),
      ),
    );
  for (const [group, title] of GROUPS) {
    const list = app.commands.filter((c) => c.group === group);
    if (!list.length) continue;
    el.append(h('section', { class: 'card' }, h('h2', {}, title), ...list.map(commandRow)));
  }
  el.append(outputCard());
}
