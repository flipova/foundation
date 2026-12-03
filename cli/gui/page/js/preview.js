import { h } from './dom.js';
import { api } from './api.js';
import { app } from './store.js';
import { node } from './rn-style.js';

export async function viewPreview(el) {
  if (!app.S.previewAvailable) {
    el.append(
      h(
        'div',
        { class: 'card' },
        h('h2', {}, 'Preview'),
        h(
          'p',
          {},
          'The preview draws the published components, which are not built here. Run `npm run build` in the package, or use the published package.',
        ),
      ),
    );
    return;
  }
  let p;
  try {
    p = await api('/api/preview?theme=' + encodeURIComponent(app.themeId));
  } catch (e) {
    el.append(h('p', { class: 'err' }, e.message));
    return;
  }
  if (!p.available) {
    el.append(h('div', { class: 'card' }, h('p', { class: 'err' }, p.reason)));
    return;
  }
  const stage = h('div', { class: 'stage' });
  stage.style.background = p.background;
  stage.style.color = p.foreground;
  for (const g of p.groups) {
    stage.append(h('h3', {}, g.title));
    const row = h('div', { class: 'spec' });
    for (const it of g.items) row.append(h('figure', {}, node(it.node), h('figcaption', {}, it.label)));
    stage.append(row);
  }
  el.append(stage);
}
