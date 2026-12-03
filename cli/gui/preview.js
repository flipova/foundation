'use strict';
/** The preview: specimens of every component for one theme, drawn from the published contract (dist), as plain view/text trees. */
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE_ROOT = path.resolve(__dirname, '..', '..');

/** The contract the components are built from, as published (dist) -- the preview shows the real recipes. */
function loadContract() {
  const file = path.join(PACKAGE_ROOT, 'dist', 'contract', 'index.js');
  if (!fs.existsSync(file)) return null;
  return require(file);
}

const view = (style, children = []) => ({ k: 'view', style, children });
const text = (style, value) => ({ k: 'text', style, text: value });

/** Specimens of every component for one theme, as plain view/text trees the page draws. */
function specimens(contract, registry, themeId) {
  const c = contract;
  const t = c.resolveTheme(themeId, registry);
  const R = c;
  const groups = [];
  const add = (title, items) => groups.push({ title, items });

  add(
    'Button',
    ['default', 'secondary', 'outline', 'destructive', 'ghost', 'link']
      .map((variant) => {
        const r = R.buttonRecipe({ variant }, t);
        return { label: variant, node: view(r.container, [text(r.label, 'Button')]) };
      })
      .concat(
        (() => {
          const r = R.buttonRecipe({ disabled: true }, t);
          return [{ label: 'disabled', node: view(r.container, [text(r.label, 'Button')]) }];
        })(),
      ),
  );
  add('Heading & Text', [
    ...[1, 2, 3, 5].map((level) => ({
      label: `heading ${level}`,
      node: text(R.headingRecipe({ level }, t), 'The quick brown fox'),
    })),
    { label: 'text md', node: text(R.textRecipe({ size: 'md' }, t), 'Body text uses the foreground colour.') },
    { label: 'text bold', node: text(R.textRecipe({ size: 'sm', bold: true }, t), 'Small and bold') },
  ]);
  const input = R.inputRecipe({}, t);
  const area = R.textareaRecipe({}, t);
  const select = R.selectRecipe({ options: [] }, t);
  add('Fields', [
    {
      label: 'input',
      node: view(input.container, [text({ ...input.field, color: input.placeholderTextColor }, 'Placeholder')]),
    },
    {
      label: 'invalid',
      node: view(R.inputRecipe({ invalid: true }, t).container, [
        text({ ...input.field, color: input.placeholderTextColor }, 'Placeholder'),
      ]),
    },
    {
      label: 'textarea',
      node: view({ ...area.field, justifyContent: 'flex-start' }, [
        text({ color: area.placeholderTextColor, fontSize: area.field.fontSize }, 'Write something…'),
      ]),
    },
    {
      label: 'select (open)',
      node: view({ width: '100%' }, [
        view(select.trigger, [text(select.triggerLabel, 'Alpha'), text({ color: select.placeholderColor }, '▾')]),
        view(select.menu, [
          view({ ...select.option, ...select.optionSelected }, [
            text({ ...select.optionLabel, ...select.optionLabelSelected }, 'Alpha'),
          ]),
          view(select.option, [text(select.optionLabel, 'Beta')]),
        ]),
      ]),
    },
  ]);
  const cb = (checked) => R.checkboxRecipe({ checked }, t);
  const rd = R.radioRecipe({ options: [] }, t);
  const sw = R.switchRecipe({}, t);
  const knob = sw.height - 4;
  add('Choices', [
    ...[true, false].map((checked) => ({
      label: checked ? 'checked' : 'unchecked',
      node: view(cb(checked).row, [
        view(cb(checked).box, checked ? [text(cb(checked).mark, '✓')] : []),
        text(cb(checked).label, 'Label'),
      ]),
    })),
    {
      label: 'radio',
      node: view(
        rd.group,
        [true, false].map((sel) =>
          view(rd.row, [view(rd.circle(sel), sel ? [view(rd.dot)] : []), text(rd.label, sel ? 'Selected' : 'Other')]),
        ),
      ),
    },
    ...[true, false].map((on) => ({
      label: on ? 'switch on' : 'switch off',
      node: view(
        {
          width: sw.width,
          height: sw.height,
          borderRadius: 9999,
          backgroundColor: on ? sw.trackOn : sw.trackOff,
          justifyContent: 'center',
          paddingHorizontal: 2,
          alignItems: on ? 'flex-end' : 'flex-start',
        },
        [view({ width: knob, height: knob, borderRadius: 9999, backgroundColor: sw.thumb })],
      ),
    })),
  ]);
  const card = R.cardRecipe({}, t);
  add('Card & Badge', [
    {
      label: 'card',
      node: view(card, [
        text(R.headingRecipe({ level: 4 }, t), 'Card title'),
        text(R.textRecipe({ size: 'sm' }, t), 'Cards sit on the card colour with a border and a soft shadow.'),
      ]),
    },
    ...['default', 'secondary', 'destructive', 'outline'].map((variant) => {
      const r = R.badgeRecipe({ variant }, t);
      return { label: `badge ${variant}`, node: view(r.container, [text(r.label, 'New')]) };
    }),
  ]);
  add('Avatar & Divider', [
    ...['sm', 'md', 'lg', 'xl'].map((size) => {
      const r = R.avatarRecipe({ size }, t);
      return { label: size, node: view(r.container, [text(r.initials, 'AL')]) };
    }),
    { label: 'divider', node: view(R.dividerRecipe({}, t)) },
  ]);
  const tabs = R.tabsRecipe({ tabs: [] }, t);
  add('Tabs', [
    {
      label: 'tabs',
      node: view({ width: '100%' }, [
        view(tabs.list, [
          view(tabs.tab(true, false), [text(tabs.label(true), 'Overview')]),
          view(tabs.tab(false, false), [text(tabs.label(false), 'Settings')]),
        ]),
        view(tabs.panel, [text(R.textRecipe({ size: 'sm' }, t), 'Panel content')]),
      ]),
    },
  ]);
  add('Feedback', [
    ...['info', 'success', 'warning', 'error'].map((variant) => {
      const r = R.alertRecipe({ variant }, t);
      return {
        label: `alert ${variant}`,
        node: view(r.container, [
          text(r.title, variant[0].toUpperCase() + variant.slice(1)),
          text(r.body, 'Something worth knowing.'),
        ]),
      };
    }),
    (() => {
      const r = R.toastRecipe({ variant: 'success' }, t);
      return {
        label: 'toast',
        node: view(r.container, [view({ flex: 1 }, [text(r.title, 'Saved'), text(r.body, 'All changes are stored.')])]),
      };
    })(),
  ]);
  const pr = R.progressRecipe({ value: 60 }, t);
  const sk = R.skeletonRecipe({ width: 160 }, t);
  const sp = R.spinnerRecipe({ size: 'md' }, t);
  add('Progress & Loading', [
    { label: 'progress 60%', node: view(pr.track, [view(pr.bar)]) },
    { label: 'skeleton', node: view(sk.block) },
    {
      label: 'spinner',
      node: view({
        width: 24,
        height: 24,
        borderRadius: 9999,
        borderWidth: 3,
        borderColor: sp.color,
        borderTopColor: 'transparent',
      }),
    },
  ]);
  const md = R.modalRecipe({ visible: true }, t);
  add('Modal', [
    {
      label: 'panel',
      node: view(md.panel, [
        text(md.title, 'Delete this item?'),
        text(R.textRecipe({ size: 'sm' }, t), 'This cannot be undone.'),
      ]),
    },
  ]);
  return { background: t.colors.background, foreground: t.colors.foreground, groups };
}

module.exports = { loadContract, specimens };
