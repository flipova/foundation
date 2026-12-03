// The state every page shares. `app.render` is set by main.js (pages never import it: no cycles).
import { api } from './api.js';
import { say } from './dom.js';

export const app = {
  S: null, // the working copy: colours, scales, themes, documents (from /api/state)
  page: 'project',
  themeId: null,
  editTheme: null,
  scale: 'spacing',
  doc: 'tokens.xml',
  drafts: {}, // text typed in the Documents editor and not applied yet, by document name
  status: null, // health of the saved files (from /api/status); null = to be fetched
  project: null,
  commands: null,
  runs: [], // what was run in this session, newest first
  running: null, // label of the command being run
  render: () => {},
};

/** One edit of the working copy; the server answers with the new state, or refuses with a message. */
export async function edit(op) {
  try {
    app.S = await api('/api/edit', op);
    return true;
  } catch (e) {
    say(e.message);
    return false;
  } finally {
    app.render();
  }
}

export const go = (page) => {
  app.page = page;
  app.render();
};
