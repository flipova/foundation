import { h } from './dom.js';
import { app, edit } from './store.js';

export function viewScales(el) {
  const names = Object.keys(app.S.scales);
  const sel = h(
    'select',
    {
      'aria-label': 'scale',
      onchange: (e) => {
        app.scale = e.target.value;
        app.render();
      },
    },
    names.map((n) => h('option', { value: n, selected: n === app.scale }, n)),
  );
  const rows = app.S.scales[app.scale] || [];
  const nid = h('input', { type: 'text', placeholder: 'id', size: 8, 'aria-label': 'new id' });
  const nval = h('input', { type: 'number', step: 'any', placeholder: 'value', 'aria-label': 'new value' });
  el.append(
    h(
      'section',
      { class: 'card' },
      h('h2', {}, 'Scale'),
      h('div', { class: 'row' }, sel),
      h(
        'table',
        { style: 'margin-top:10px' },
        h('thead', {}, h('tr', {}, h('th', {}, 'id'), h('th', {}, 'value'), h('th', {}))),
        h(
          'tbody',
          {},
          rows.map((r) =>
            h(
              'tr',
              {},
              h('td', {}, h('code', {}, r.id)),
              h(
                'td',
                {},
                h('input', {
                  type: 'number',
                  step: 'any',
                  value: r.value,
                  'aria-label': `${app.scale} ${r.id}`,
                  onchange: (e) => edit({ type: 'setScale', scale: app.scale, id: r.id, value: e.target.value }),
                }),
              ),
              h(
                'td',
                {},
                h(
                  'button',
                  {
                    class: 'ghost',
                    'aria-label': `remove ${r.id}`,
                    onclick: () => edit({ type: 'removeScale', scale: app.scale, id: r.id }),
                  },
                  '×',
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        'div',
        { class: 'row', style: 'margin-top:12px' },
        nid,
        nval,
        h(
          'button',
          { onclick: () => edit({ type: 'addScale', scale: app.scale, id: nid.value.trim(), value: nval.value }) },
          'Add value',
        ),
      ),
    ),
  );
}
