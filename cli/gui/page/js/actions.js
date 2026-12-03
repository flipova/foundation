// What the header does: validate, save, revert. The outcome is shown in the notice under the header.
import { api } from './api.js';
import { say } from './dom.js';
import { app } from './store.js';

export async function validate() {
  try {
    const r = await api('/api/validate', {});
    app.notice = { ok: r.ok, title: r.ok ? 'Everything checks out' : 'Some checks failed', steps: r.steps };
  } catch (e) {
    say(e.message);
  }
  app.render();
}

export async function save() {
  try {
    const r = await api('/api/save', {});
    app.notice = {
      ok: r.ok,
      title: r.ok ? 'Saved: the documents and the generated files are up to date' : 'Not saved: a check failed',
      steps: r.steps,
    };
    if (r.ok) {
      app.S = await api('/api/state');
      app.status = null;
      app.drafts = {};
    }
  } catch (e) {
    say(e.message);
  }
  app.render();
}

export async function revert() {
  if (app.S.dirty && !confirm('Discard every unsaved change?')) return;
  try {
    app.S = await api('/api/edit', { type: 'revert' });
    app.drafts = {};
    app.notice = null;
  } catch (e) {
    say(e.message);
  }
  app.render();
}

/** Re-read the documents from the project (a command or a text editor changed them under the editor). */
export async function reloadFromDisk() {
  if (app.S.dirty && !confirm('This drops your unsaved changes and reads the files on disk. Continue?')) return;
  try {
    app.S = await api('/api/edit', { type: 'reload' });
    app.drafts = {};
    app.status = null;
  } catch (e) {
    say(e.message);
  }
  app.render();
}
