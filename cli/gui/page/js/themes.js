import { h } from './dom.js';
import { app, edit } from './store.js';
import { normHex } from './colours.js';

export function viewThemes(el) {
  const t = app.S.themes.find((x) => x.id === app.editTheme) || app.S.themes[0];
  app.editTheme = t.id;
  const list = h(
    'div',
    { class: 'list' },
    app.S.themes.map((x) =>
      h(
        'button',
        {
          'aria-current': x.id === t.id ? 'true' : null,
          onclick: () => {
            app.editTheme = x.id;
            app.themeId = x.id;
            app.render();
          },
        },
        x.id,
        h(
          'div',
          { style: 'color:var(--mute);font-size:12px' },
          `${x.mode} · ${x.variant}${x.id === app.S.default ? ' · ★ used first' : ''}`,
        ),
      ),
    ),
  );
  const nid = h('input', { type: 'text', placeholder: 'new-theme-id', 'aria-label': 'new theme id' });
  const nmode = h(
    'select',
    { 'aria-label': 'new theme mode' },
    ['light', 'dark'].map((m) => h('option', { value: m }, m)),
  );
  const nvar = h('input', {
    type: 'text',
    placeholder: 'variant',
    value: 'default',
    'aria-label': 'new theme variant',
  });
  const rid = h('input', { type: 'text', value: t.id, 'aria-label': 'theme id' });
  const rmode = h(
    'select',
    { 'aria-label': 'mode' },
    ['light', 'dark'].map((m) => h('option', { value: m, selected: m === t.mode }, m)),
  );
  const rvar = h('input', { type: 'text', value: t.variant, 'aria-label': 'variant' });
  const colourIds = app.S.colors.map((c) => c.id);
  const roleRow = (r) => {
    const cur = r.ref ? r.ref.replace('$ref.tokens.color.', '') : null;
    const sel = h(
      'select',
      {
        'aria-label': `${t.id} ${r.id}`,
        onchange: (e) => {
          if (e.target.value === '__custom') custom.click();
          else edit({ type: 'setRole', theme: t.id, role: r.id, ref: '$ref.tokens.color.' + e.target.value });
        },
      },
      ...colourIds.map((c) => h('option', { value: c, selected: c === cur }, c)),
      h('option', { value: '__custom', selected: !r.ref }, r.ref ? 'custom colour…' : `custom ${r.value}`),
    );
    const custom = h('input', {
      type: 'color',
      value: normHex(r.value || r.color || '#000000'),
      style: 'width:0;height:0;opacity:0;position:absolute',
      'aria-hidden': 'true',
      tabindex: '-1',
      onchange: (e) => edit({ type: 'setRole', theme: t.id, role: r.id, value: e.target.value }),
    });
    return h(
      'tr',
      {},
      h(
        'td',
        {},
        h('code', {}, r.id),
        r.required ? null : h('span', { class: 'badge', style: 'margin-left:6px' }, 'extra'),
      ),
      h('td', {}, h('span', { class: 'dot', style: `background:${r.color || 'transparent'}` })),
      h('td', {}, sel, custom),
      h('td', {}, h('code', {}, r.color || '')),
    );
  };
  el.append(
    h(
      'div',
      { class: 'split' },
      h(
        'div',
        {},
        h('div', { class: 'card' }, h('h2', {}, 'Themes'), list),
        h(
          'div',
          { class: 'card' },
          h('h2', {}, 'Duplicate'),
          h(
            'div',
            { class: 'row' },
            nid,
            nmode,
            nvar,
            h(
              'button',
              {
                onclick: () =>
                  edit({
                    type: 'addTheme',
                    id: nid.value.trim(),
                    mode: nmode.value,
                    variant: nvar.value.trim(),
                    from: t.id,
                  }),
              },
              `Copy “${t.id}”`,
            ),
          ),
        ),
      ),
      h(
        'div',
        {},
        h(
          'div',
          { class: 'card' },
          h('h2', {}, `Theme “${t.id}”`),
          h(
            'div',
            { class: 'row' },
            rid,
            rmode,
            rvar,
            h(
              'button',
              {
                onclick: async () => {
                  const nid2 = rid.value.trim();
                  await edit({
                    type: 'setTheme',
                    id: t.id,
                    newId: nid2,
                    mode: rmode.value,
                    variant: rvar.value.trim(),
                  });
                  if (app.S.themes.some((x) => x.id === nid2)) {
                    app.editTheme = nid2;
                    app.themeId = nid2;
                    app.render();
                  }
                },
              },
              'Apply',
            ),
            h(
              'button',
              {
                onclick: () => {
                  if (confirm(`Delete theme “${t.id}”?`)) edit({ type: 'removeTheme', id: t.id });
                },
              },
              'Delete',
            ),
          ),
          t.missing.length
            ? h(
                'p',
                { class: 'err' },
                `Missing role(s) the components read: ${t.missing.join(', ')}. Add them to design/themes.xml.`,
              )
            : h('p', { class: 'okc' }, 'Every role the components read is defined.'),
        ),
        h(
          'div',
          { class: 'card' },
          h('h2', {}, 'Roles'),
          h(
            'table',
            {},
            h('thead', {}, h('tr', {}, h('th', {}, 'role'), h('th', {}), h('th', {}, 'colour'), h('th', {}, 'value'))),
            h('tbody', {}, t.roles.map(roleRow)),
          ),
        ),
      ),
    ),
  );
}
