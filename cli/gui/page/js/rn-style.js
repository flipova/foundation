// The recipes are React Native style objects; the preview draws them as HTML.
const SIDES = {
  paddingHorizontal: ['padding-left', 'padding-right'],
  paddingVertical: ['padding-top', 'padding-bottom'],
  marginHorizontal: ['margin-left', 'margin-right'],
  marginVertical: ['margin-top', 'margin-bottom'],
};
const UNITLESS = new Set(['flex', 'opacity', 'fontWeight', 'zIndex', 'lineHeight_', 'shadowOpacity', 'elevation']);
export function css(style) {
  const o = {};
  const sh = {};
  for (const [k, v] of Object.entries(style || {})) {
    if (k.startsWith('shadow') || k === 'elevation' || k === 'textAlignVertical') {
      sh[k] = v;
      continue;
    }
    const px = typeof v === 'number' && !UNITLESS.has(k) ? v + 'px' : v;
    if (SIDES[k]) SIDES[k].forEach((p) => (o[p] = px));
    else o[k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())] = px;
  }
  if (sh.shadowColor) {
    const c = sh.shadowColor.replace('#', '');
    const n = parseInt(c.length === 3 ? [...c].map((x) => x + x).join('') : c, 16);
    const off = sh.shadowOffset || { width: 0, height: 0 };
    o['box-shadow'] =
      `${off.width}px ${off.height}px ${sh.shadowRadius || 0}px rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${sh.shadowOpacity ?? 1})`;
  }
  o.display = o.display || 'flex';
  o['flex-direction'] = o['flex-direction'] || 'column';
  o['box-sizing'] = 'border-box';
  if (o['border-width'] && !o['border-style']) o['border-style'] = 'solid';
  for (const s of ['top', 'right', 'bottom', 'left'])
    if (o[`border-${s}-width`] && !o[`border-${s}-color`] && o['border-color'])
      o[`border-${s}-color`] = o['border-color'];
  return Object.entries(o)
    .map(([k, v]) => `${k}:${v}`)
    .join(';');
}
export function node(n) {
  const e = document.createElement(n.k === 'text' ? 'span' : 'div');
  e.setAttribute(
    'style',
    n.k === 'text' ? css({ ...n.style, display: 'block' }).replace('display:flex', 'display:block') : css(n.style),
  );
  if (n.k === 'text') {
    e.textContent = n.text;
  } else for (const c of n.children || []) e.append(node(c));
  return e;
}
