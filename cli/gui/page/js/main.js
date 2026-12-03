// The editor: the sidebar, the header, and which page is drawn.
import { h, $, say } from './dom.js';
import { api } from './api.js';
import { app, go } from './store.js';
import { validate, save, revert, reloadFromDisk } from './actions.js';
import { viewProject } from './project.js';
import { viewPreview } from './preview.js';
import { viewColours } from './colours.js';
import { viewScales } from './scales.js';
import { viewThemes } from './themes.js';
import { viewDocuments } from './documents.js';
import { viewCommands } from './commands.js';

const PAGES = {
  project: ['Project', viewProject],
  preview: ['Preview', viewPreview],
  colours: ['Colours', viewColours],
  scales: ['Scales', viewScales],
  themes: ['Themes', viewThemes],
  documents: ['Documents', viewDocuments],
  commands: ['Commands', viewCommands],
};
const NAV = [
  ['project', 'preview'],
  ['Design', 'colours', 'scales', 'themes'],
  ['documents', 'commands'],
];

let token = 0;

function badgeFor(page) {
  if (page === 'documents' && app.S.changed.length) return h('span', { class: 'pill warn' }, app.S.changed.length);
  if (page === 'commands' && app.running) return h('span', { class: 'pill' }, '…');
  if (page === 'project' && app.status) {
    const n =
      app.status.checks.filter((c) => !c.ok).length + app.status.environment.filter((f) => f.level === 'fail').length;
    if (n) return h('span', { class: 'pill bad' }, n);
  }
  return null;
}

function sidebar() {
  const nav = $('#nav');
  nav.replaceChildren(
    ...NAV.map((group) => {
      const [first, ...rest] = group;
      const hasTitle = !PAGES[first];
      const pages = hasTitle ? rest : group;
      return h(
        'div',
        { class: 'group' },
        hasTitle ? h('div', { class: 'group-title' }, first) : null,
        pages.map((page) =>
          h(
            'button',
            { 'aria-current': app.page === page ? 'page' : null, onclick: () => go(page) },
            h('span', {}, PAGES[page][0]),
            badgeFor(page),
          ),
        ),
      );
    }),
  );
  if (app.project) $('#version').textContent = `foundation ${app.project.version}`;
}

function header() {
  $('#title').textContent = PAGES[app.page][0];
  const d = $('#dirty');
  d.textContent = app.S.dirty ? `${app.S.changed.length} unsaved` : 'saved';
  d.className = `badge ${app.S.dirty ? 'dirty' : 'clean'}`;
  d.title = app.S.dirty ? app.S.changed.join(', ') : 'The project holds what you see';
  $('#save').disabled = !app.S.dirty;
  $('#revert').disabled = !app.S.dirty;
  const ids = app.S.themes.map((t) => t.id);
  if (!ids.includes(app.themeId)) app.themeId = app.S.default && ids.includes(app.S.default) ? app.S.default : ids[0];
  const controls = $('#controls');
  controls.replaceChildren();
  if (app.page === 'preview')
    controls.append(
      h(
        'label',
        { class: 'row' },
        'Theme',
        h(
          'select',
          {
            'aria-label': 'Preview theme',
            onchange: (e) => {
              app.themeId = e.target.value;
              app.render();
            },
          },
          ids.map((i) => h('option', { value: i, selected: i === app.themeId }, i)),
        ),
      ),
    );
}

function banners() {
  const box = $('#banners');
  box.replaceChildren();
  if (app.S.disk && app.S.disk.length)
    box.append(
      h(
        'div',
        { class: 'banner warn' },
        h('span', {}, `Changed on disk since you opened the editor: ${app.S.disk.join(', ')}.`),
        h('button', { onclick: reloadFromDisk }, 'Read them again'),
      ),
    );
  if (app.S.error) box.append(h('div', { class: 'banner bad' }, h('span', {}, app.S.error)));
  if (app.notice) {
    const n = app.notice;
    box.append(
      h(
        'div',
        { class: `banner ${n.ok ? 'ok' : 'bad'}` },
        h(
          'details',
          { open: !n.ok || undefined },
          h('summary', {}, `${n.ok ? '✓' : '✗'} ${n.title}`),
          n.steps.map((s) =>
            h(
              'div',
              { class: 'step' },
              h('strong', { class: s.ok ? 'okc' : 'err' }, `${s.ok ? '✓' : '✗'} ${s.name}`),
              s.output ? h('pre', {}, s.output) : null,
            ),
          ),
        ),
        h(
          'button',
          {
            class: 'ghost',
            'aria-label': 'Dismiss',
            onclick: () => {
              app.notice = null;
              app.render();
            },
          },
          '×',
        ),
      ),
    );
  }
}

async function render() {
  const mine = ++token;
  sidebar();
  header();
  banners();
  const page = h('div', { class: 'page' });
  await PAGES[app.page][1](page);
  if (mine !== token) return;
  const y = window.scrollY;
  $('#main').replaceChildren(page);
  window.scrollTo(0, y);
}
app.render = render;

$('#revert').addEventListener('click', revert);
$('#validate').addEventListener('click', validate);
$('#save').addEventListener('click', save);
addEventListener('beforeunload', (e) => {
  if (app.S && app.S.dirty) {
    e.preventDefault();
    e.returnValue = '';
  }
});

Promise.all([api('/api/state'), api('/api/project')])
  .then(([state, project]) => {
    app.S = state;
    app.project = project;
    render();
  })
  .catch((e) => {
    document.body.textContent = e.message;
    say(e.message);
  });
