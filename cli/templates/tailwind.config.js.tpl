// tailwind.config.js
// Injected by `npx flipova-design init` -- safe to edit, safe to regenerate.
// The whole design system is the generated theme below: it holds no design value.
const tokens = require('@flipova/foundation/tokens');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{tsx,ts,jsx,js}',
    './components/**/*.{tsx,ts,jsx,js}',
    './src/**/*.{tsx,ts,jsx,js}',
  ],
  presets: [require('nativewind/preset')],
  important: 'html',
  theme: { extend: tokens.theme },
};
