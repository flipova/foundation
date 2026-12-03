// The Documents page: the XML the whole design system is built from, as text. Structured pages (Colours, Scales, Themes)
// edit the same files; this one is for everything they do not cover (the manifest, a new token family, a comment).
import { h, say } from './dom.js';
import { api } from './api.js';
import { app, edit } from './store.js';

/** Put the cursor on the line an XML error names ("line 12, column 4"). */
function jumpTo(area, message) {
  const m = /line (\d+)(?:, column (\d+))?/.exec(message);
  if (!m) return;
  const lines = area.value.split('\n');
  const line = Math.min(Number(m[1]), lines.length);
  const offset = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0) + Math.max(0, Number(m[2] || 1) - 1);
  area.focus();
  area.setSelectionRange(offset, offset);
  area.scrollTop = Math.max(0, (line - 4) * 18);
}

export async function viewDocuments(el) {
  const docs = app.S.documents;
  if (!docs.some((d) => d.name === app.doc)) app.doc = docs[0].name;
  const doc = docs.find((d) => d.name === app.doc);

  const list = h(
    'div',
    { class: 'list' },
    docs.map((d) =>
      h(
        'button',
        {
          'aria-current': d.name === app.doc ? 'true' : null,
          onclick: () => {
            app.doc = d.name;
            app.render();
          },
        },
        h(
          'span',
          {},
          h('code', {}, d.name),
          d.dirty || app.drafts[d.name] != null ? h('i', { class: 'dot-dirty', title: 'unsaved' }) : null,
        ),
        h('small', {}, d.editable ? d.title : `${d.title} (read-only)`),
      ),
    ),
  );

  let saved;
  try {
    saved = (await api(`/api/doc?name=${encodeURIComponent(doc.name)}`)).text;
  } catch (e) {
    el.append(h('p', { class: 'err' }, e.message));
    return;
  }
  const draft = app.drafts[doc.name];
  const area = h('textarea', {
    class: 'xml',
    spellcheck: 'false',
    wrap: 'off',
    'aria-label': doc.name,
    readonly: !doc.editable,
  });
  area.value = draft ?? saved;
  const message = h('p', { class: 'err', role: 'alert' });
  const state = h('span', { class: 'badge' });
  const paint = () => {
    const typed = area.value !== saved;
    if (typed) app.drafts[doc.name] = area.value;
    else delete app.drafts[doc.name];
    state.textContent = typed ? 'edited here, not applied' : doc.dirty ? 'applied, not saved' : 'same as saved';
    state.className = `badge${typed || doc.dirty ? ' dirty' : ' clean'}`;
    apply.disabled = !typed;
  };
  const applyNow = async () => {
    message.textContent = '';
    try {
      app.S = await api('/api/edit', { type: 'setDocument', name: doc.name, text: area.value });
      delete app.drafts[doc.name];
      say(`${doc.name} applied to the working copy. Save writes it to the project.`);
      app.render();
    } catch (e) {
      message.textContent = e.message;
      jumpTo(area, e.message);
    }
  };
  const apply = h('button', { class: 'primary', onclick: applyNow }, 'Apply');
  area.addEventListener('input', paint);
  area.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && doc.editable) {
      e.preventDefault();
      applyNow();
    }
  });
  paint();

  const tools = doc.editable
    ? h(
        'div',
        { class: 'row' },
        apply,
        h(
          'button',
          {
            onclick: async () => {
              delete app.drafts[doc.name];
              if (doc.dirty) await edit({ type: 'revertDocument', name: doc.name });
              else app.render();
            },
          },
          'Reset to saved',
        ),
        h('span', { class: 'mute' }, 'Ctrl/Cmd + Enter applies'),
        state,
      )
    : h(
        'p',
        { class: 'mute' },
        doc.name === 'schema.xsd' ? 'Read-only: it belongs to the package.' : 'Read-only: Save rewrites it.',
      );

  el.append(
    h(
      'div',
      { class: 'split' },
      h('div', { class: 'card' }, h('h2', {}, 'Documents'), list),
      h('div', { class: 'card' }, h('h2', {}, doc.title), h('p', { class: 'mute' }, doc.about), area, message, tools),
    ),
  );
}
