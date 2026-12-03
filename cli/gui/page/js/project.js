// The Project page: is everything in order, what is wrong and which command fixes it, where things are.
import { h, say } from './dom.js';
import { api } from './api.js';
import { app, go } from './store.js';
import { runCommand } from './commands.js';

const FIXES = {
  generated: { label: 'Generate', run: () => runCommand('gen') },
  canonical: { label: 'Update the index', run: () => runCommand('canonical') },
  registries: { label: 'Open the documents', run: () => go('documents') },
};

async function load() {
  try {
    const [status, project] = await Promise.all([api('/api/status'), api('/api/project')]);
    app.status = status;
    app.project = project;
  } catch (e) {
    say(e.message);
    app.status = { checks: [], environment: [] };
  }
  if (app.page === 'project') app.render();
}

const mark = (ok) => h('span', { class: `mark ${ok ? 'okc' : 'err'}`, 'aria-hidden': 'true' }, ok ? '✓' : '✕');

function summary(problems) {
  if (problems === 0)
    return h(
      'div',
      { class: 'hero ok' },
      h('h2', {}, 'Everything is in order'),
      h('p', {}, 'The documents are valid, the generated files are up to date, and the environment looks right.'),
    );
  return h(
    'div',
    { class: 'hero bad' },
    h('h2', {}, `${problems} thing${problems > 1 ? 's' : ''} to look at`),
    h('p', {}, 'Each one says what is wrong and what fixes it.'),
  );
}

function checkRow(c) {
  const fix = FIXES[c.id];
  return h(
    'li',
    { class: 'check' },
    mark(c.ok),
    h(
      'div',
      { class: 'check-main' },
      h('strong', {}, c.title),
      c.ok ? null : h('pre', {}, c.detail),
      c.ok || !c.fix ? null : h('p', { class: 'mute' }, c.fix),
    ),
    !c.ok && fix ? h('button', { disabled: !!app.running, onclick: fix.run }, fix.label) : null,
  );
}

function environmentRows(list) {
  if (!list.length)
    return [
      h(
        'li',
        { class: 'check' },
        mark(true),
        h(
          'div',
          { class: 'check-main' },
          h('strong', {}, 'One copy of React and of each native module, versions in range'),
        ),
      ),
    ];
  return list.map((f) =>
    h(
      'li',
      { class: 'check' },
      mark(f.level === 'ok'),
      h('div', { class: 'check-main' }, h('strong', {}, f.title), f.fix ? h('p', { class: 'mute' }, f.fix) : null),
    ),
  );
}

function wiring(p) {
  if (!p.wiring)
    return h(
      'section',
      { class: 'card' },
      h('h2', {}, 'App wiring'),
      h('p', { class: 'mute' }, 'You are inside the foundation repository itself: it has no app wiring to add.'),
    );
  const missing = Object.entries(p.wiring).filter(([, ok]) => !ok);
  return h(
    'section',
    { class: 'card' },
    h('h2', {}, 'App wiring'),
    h(
      'p',
      { class: 'mute' },
      'The files and npm scripts an app needs to use the generated theme. Adding them never overwrites yours.',
    ),
    h(
      'ul',
      { class: 'checks' },
      Object.entries(p.wiring).map(([name, ok]) =>
        h('li', { class: 'check' }, mark(ok), h('div', { class: 'check-main' }, h('code', {}, name))),
      ),
    ),
    missing.length
      ? h(
          'div',
          { class: 'row', style: 'margin-top:12px' },
          h(
            'button',
            { class: 'primary', disabled: !!app.running, onclick: () => runCommand('init') },
            'Add what is missing',
          ),
        )
      : null,
  );
}

function where(p) {
  const rows = [
    ['Version', `@flipova/foundation ${p.version}`],
    ['Design documents', p.designDir],
    ['Generated files', p.artifacts],
    ['Project', p.projectRoot],
    ['Node', p.node],
  ];
  return h(
    'section',
    { class: 'card' },
    h('h2', {}, 'Where things are'),
    h(
      'table',
      {},
      h(
        'tbody',
        {},
        rows.map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, h('code', {}, v)))),
      ),
    ),
  );
}

export async function viewProject(el) {
  if (!app.status) {
    el.append(
      h(
        'div',
        { class: 'hero' },
        h('h2', {}, 'Checking the project…'),
        h('p', {}, 'Reading the saved documents and the environment.'),
      ),
    );
    if (!app.loading) {
      app.loading = true;
      load().finally(() => {
        app.loading = false;
      });
    }
    return;
  }
  const { checks, environment } = app.status;
  const problems = checks.filter((c) => !c.ok).length + environment.filter((f) => f.level === 'fail').length;
  if (app.S.dirty)
    el.append(
      h(
        'div',
        { class: 'banner warn' },
        h('span', {}, 'These checks read the saved files. Save to include your changes.'),
      ),
    );
  el.append(
    summary(problems),
    h(
      'section',
      { class: 'card' },
      h('h2', {}, 'Design documents'),
      h('ul', { class: 'checks' }, checks.map(checkRow)),
      h(
        'div',
        { class: 'row', style: 'margin-top:12px' },
        h('button', { disabled: !!app.running, onclick: () => runCommand('pipeline') }, 'Run the whole pipeline'),
        h(
          'button',
          {
            class: 'ghost',
            onclick: () => {
              app.status = null;
              app.render();
            },
          },
          'Check again',
        ),
      ),
    ),
    h(
      'section',
      { class: 'card' },
      h('h2', {}, 'Environment'),
      h('ul', { class: 'checks' }, environmentRows(environment)),
    ),
    wiring(app.project),
    where(app.project),
  );
}
