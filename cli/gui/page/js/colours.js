import { h } from './dom.js';
import { api } from './api.js';
import { app, edit } from './store.js';

function palettes() {
  const groups = new Map();
  for (const c of app.S.colors) {
    const i = c.id.lastIndexOf('.');
    const name = i < 0 ? '(single colours)' : c.id.slice(0, i);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(c);
  }
  return groups;
}
export function viewColours(el) {
  for (const [name, items] of palettes()) {
    const base = h('input', {
      type: 'color',
      value: (items.find((c) => c.id.endsWith('.500')) || items[0]).value.slice(0, 7),
      'aria-label': `base colour for ${name}`,
    });
    el.append(
      h(
        'section',
        { class: 'card' },
        h('h2', {}, name),
        h(
          'div',
          { class: 'swatches' },
          items.map((c) => {
            const pick = h('input', {
              type: 'color',
              value: normHex(c.value),
              'aria-label': c.id,
              onchange: (e) => edit({ type: 'setColor', id: c.id, value: e.target.value }),
            });
            return h(
              'div',
              { class: 'sw' },
              pick,
              h(
                'div',
                { class: 'meta' },
                h('code', {}, c.id.slice(c.id.lastIndexOf('.') + 1)),
                h('code', {}, c.value),
                h(
                  'button',
                  {
                    class: 'ghost',
                    title: 'Remove',
                    'aria-label': `remove ${c.id}`,
                    onclick: () => edit({ type: 'removeColor', id: c.id }),
                  },
                  '×',
                ),
              ),
            );
          }),
        ),
        name.startsWith('(')
          ? null
          : h(
              'div',
              { class: 'row', style: 'margin-top:12px' },
              h('span', { style: 'color:var(--mute)' }, 'Build the palette from one colour (it becomes the 500):'),
              base,
              h('button', { onclick: () => edit({ type: 'palette', name, base: base.value }) }, 'Generate shades'),
            ),
      ),
    );
  }
  const id = h('input', { type: 'text', placeholder: 'brand.500', 'aria-label': 'new colour id' });
  const val = h('input', { type: 'color', value: '#2f5bea', 'aria-label': 'new colour' });
  const pname = h('input', { type: 'text', placeholder: 'brand', 'aria-label': 'new palette name' });
  const pbase = h('input', { type: 'color', value: '#2f5bea', 'aria-label': 'new palette base' });
  el.append(
    h(
      'section',
      { class: 'card' },
      h('h2', {}, 'Add'),
      h(
        'div',
        { class: 'row' },
        id,
        val,
        h('button', { onclick: () => edit({ type: 'addColor', id: id.value.trim(), value: val.value }) }, 'Add colour'),
      ),
      h(
        'div',
        { class: 'row', style: 'margin-top:10px' },
        pname,
        pbase,
        h(
          'button',
          { onclick: () => edit({ type: 'palette', name: pname.value.trim(), base: pbase.value }) },
          'New palette from this colour',
        ),
      ),
    ),
  );
}
export const normHex = (v) => {
  v = v.trim();
  return v.length === 4 ? '#' + [...v.slice(1)].map((c) => c + c).join('') : v.toLowerCase();
};
