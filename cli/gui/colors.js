'use strict';
/** Colour maths for the palette generator: one base colour (the 500) -> the eleven shades. */
const edit = require('../core/edit');

function parseHex(hex) {
  let d = hex.replace('#', '');
  if (d.length === 3) d = [...d].map((c) => c + c).join('');
  const n = parseInt(d, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (rgb) =>
  '#' +
  rgb
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** shade id -> how far the base colour (the 500) is mixed towards white (<0.5) or black (>0.5) */
const SHADE_MIX = {
  50: 0.95,
  100: 0.9,
  200: 0.75,
  300: 0.58,
  400: 0.3,
  500: 0,
  600: 0.15,
  700: 0.3,
  800: 0.45,
  900: 0.6,
  950: 0.75,
};

/** A palette from one base colour: the base is the 500, lighter shades towards white, darker towards black. */
function paletteFrom(base) {
  if (!edit.HEX.test(base)) throw new Error(`"${base}" is not a colour (#RGB or #RRGGBB)`);
  const b = parseHex(base);
  return Object.fromEntries(
    Object.entries(SHADE_MIX).map(([shade, t]) => [
      shade,
      toHex(Number(shade) < 500 ? mix(b, [255, 255, 255], t) : mix(b, [0, 0, 0], t)),
    ]),
  );
}

module.exports = { paletteFrom, parseHex, toHex };
