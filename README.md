[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2FREADME.md)

# @flipova/foundation

> Réglages à faire à la main, une fois par environnement : [SETUP.md](SETUP.md).

[![npm version](https://img.shields.io/npm/v/@flipova/foundation.svg)](https://www.npmjs.com/package/@flipova/foundation)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

UI components for React Native (iOS, Android) and Web, with **one design applied to everything**.
Write `<Button>` once; choose which library renders it (Flipova's own, gluestack, React Native
Reusables, React Native Paper, Tamagui) in one line; the look comes from your own XML themes,
which you edit visually: run `npx flipova-design`, the one command to remember.

**What it is, exactly.** Every component is a **React Native** component, written once. On iOS and Android it runs as is; on
the web it runs through [react-native-web](https://necolas.github.io/react-native-web/), which turns `View` and `Text` into
`div` and `span`. There is no separate React DOM implementation: `@flipova/foundation/web` is the same source, compiled ahead
with `react-native` already replaced, so a web app needs no alias.

## Quick start

Nothing to configure to start: no provider, no adapter, no command.

```tsx
import { Button, Card, Heading } from '@flipova/foundation';

export default () => (
  <Card>
    <Heading>Hello</Heading>
    <Button onPress={() => {}}>Continue</Button>
  </Card>
);
```

That renders with Flipova's own components and the bundled neutral light/dark theme (`<FlipovaProvider mode="system">` around
the app switches it with the device). An app only bundles the components it imports (a `Button` is about 4 kB gzip).

To make the design yours, and to choose another component library:

```bash
npm install @flipova/foundation
npx flipova-design           # the one command: opens the editor (the first time, it copies the starter themes into
                             # your project and writes theme/provider.tsx). Save writes your XML and theme/*.
```

```tsx
import { AppThemeProvider } from './theme/provider';
import { Button, Card, Heading, Input, Select, Tabs } from '@flipova/foundation';

export default () => (
  <AppThemeProvider mode="system">
    <Card>
      <Heading>Sign in</Heading>
      <Input placeholder="Email" />
      <Button onPress={signIn}>Continue</Button>
    </Card>
  </AppThemeProvider>
);
```

`theme/provider.tsx` is yours: it names the library and hands your generated theme to the components.

```tsx
<FlipovaProvider adapter={flipova} theme={designTheme} mode={mode}>
```

Switch library by changing `flipova` to `paper`, `tamagui`, `reusables` or `gluestack`
(each imported from `@flipova/foundation/providers/<name>`). Nothing else changes.

## Compatibility

|              | Supported                             |
| :----------- | :------------------------------------ |
| React        | 19 (`>=19.0.0 <20`), tested with 19.3 |
| React Native | `>=0.78`, tested with 0.88            |
| Web          | react-native-web `>=0.21`             |
| Node         | 20 or later (the tooling)             |

Run `npx flipova-design doctor` in your app: it finds two copies of React or of a native module (the "Invalid hook call"
error), versions outside the range, and a provider library whose peers are missing, and says what to install.

Outside that range nothing is tested. `react` and `react-native` are **peer dependencies and never dependencies**: an app has
exactly one copy of each, and so of every native module (reanimated, gesture-handler, safe-area-context, svg, datetimepicker),
which are optional peers needed only by the gluestack provider. The root, `/ui`, `/providers` and `/providers/flipova` need
nothing but `react` and `react-native`. `npm run deps:check` verifies this on the built package. On the web, your bundler must
resolve a library's `.web.js` before its `.js` (Metro, webpack and Vite with the extensions do).

## Where things are

```
src/
  theme/          design-theme.ts       generated from your XML: every colour of every theme, every scale
  contract/       what a component is   props (types.ts) + recipes/ (one pure function per component: the exact
                                        colours, radii, spacings, sizes) + theme resolution
  providers/
    provider.tsx  <FlipovaProvider>     mounts one library with one theme
    rn-base/      React Native's own components, shared by every adapter
    flipova/      Flipova's own         all 57 components, built from react-native only, styled only by the recipes
    gluestack/    gluestack-ui         adapter (31 native) + ui/ (the whole gluestack catalogue, as it was)
    reusables/    React Native Reusables  adapter (31 native), NativeWind classes
    paper/        React Native Paper      adapter (31 native)
    tamagui/      Tamagui                 adapter (32 native)
  ui/             the unified components   import { Button } from '@flipova/foundation' (or '/ui')
design/           the XML design documents: tokens, themes, manifest, schema (data only)
cli/              flipova-design: commands/ (one file each), core/ (generator, checker), gui/ (the editor)
```

**The unified `ui`** renders, for each component, the one the chosen library offers, with the design
applied. When the library does not have it, the **flipova provider** serves it (and when no provider
is mounted at all, flipova with the bundled neutral theme), so there is never a hole.

The contract is **the whole gluestack catalogue: 57 components**. flipova implements all of them; every other
provider implements natively what its library really has and the tests can verify, and the rest is served by
flipova. The exact table is [`COMPONENTS.md`](COMPONENTS.md) (generated), and `coverageOf(adapter)` tells it in code.

| Provider  | Native | of which the library's own | of which React Native's (shared) | Served by flipova |
| :-------- | -----: | -------------------------: | -------------------------------: | ----------------: |
| flipova   |     57 |                         43 |                               14 |                 0 |
| gluestack |     31 |                         31 |                                0 |                26 |
| reusables |     31 |                         19 |                               12 |                26 |
| paper     |     31 |                         17 |                               14 |                26 |
| tamagui   |     32 |                         20 |                               12 |                25 |

Every adapter is native for more than half of the contract. "React Native's" are the 14 components that are React
Native itself (View, ScrollView, FlatList, SectionList, VirtualizedList, SafeAreaView, KeyboardAvoidingView,
StatusBar, RefreshControl, InputAccessoryView, Image, ImageBackground, Pressable, Box): no library replaces them,
so they live once in `providers/rn-base` and every adapter that does not wrap its own serves that one.

**Alignment check** (`src/alignment.test.ts`, part of `npm test`): every directory of the gluestack catalogue
must be mapped to a contract name (a new one fails until it is), the mapping is one to one with `UI_NAMES`, flipova
has a file for every name, the unified `ui` exports every name, adapters declare only names of the contract, and
`COMPONENTS.md` is up to date (`npm run components:doc` rewrites it).

Honest limits: four gluestack modules (bottomsheet, date-time-picker, image-viewer, slider) cannot be loaded by
the test environment (native-only or missing dependencies), so no gluestack wrapper is declared for them. The
animation libraries gluestack's overlays use (react-native-reanimated, @legendapp/motion) are replaced in tests by
stand-ins in `build/stubs/` (plain views, no animation): what is verified is the gluestack component and its
wrapper, not the animation. Components gluestack has but that still fall back (Accordion, Menu, Popover, Select,
Tabs, Toast, Tooltip...) are listed with the reason in COMPONENTS.md; adding a wrapper is: write it in the adapter,
add it to its `components`, `npm run components:doc`.

Props are the same on every provider (`src/contract/types.ts`). Icons are text glyphs (no SVG
dependency), Calendar and DateTimePicker work on dates only (`YYYY-MM-DD`), and `Portal` content is drawn by the
flipova provider's host.

To go straight to one library's own components, import from its sub-path
(`@flipova/foundation/providers/paper`, `.../providers/gluestack/ui` for the whole gluestack catalogue, ...).
Only that sub-path imports the library, which is an **optional peer dependency**: the root, `/ui`,
`/contract`, `/providers` and `/providers/flipova` need nothing but `react` and `react-native`.

| Sub-path                                  | Library                | Optional peer           |
| :---------------------------------------- | :--------------------- | :---------------------- |
| `@flipova/foundation` , `/ui`             | the unified components | none                    |
| `@flipova/foundation/providers/flipova`   | Flipova's own          | none                    |
| `@flipova/foundation/providers/gluestack` | gluestack-ui           | `nativewind`            |
| `@flipova/foundation/providers/reusables` | React Native Reusables | `@rn-primitives/switch` |
| `@flipova/foundation/providers/paper`     | React Native Paper     | `react-native-paper`    |
| `@flipova/foundation/providers/tamagui`   | Tamagui                | `@tamagui/core`         |

### Which import?

| You are building                                     | Import from                                            |
| :--------------------------------------------------- | :----------------------------------------------------- |
| a React Native app (Expo or bare)                    | `@flipova/foundation`                                  |
| a web app (Vite, webpack, Next.js, server rendering) | `@flipova/foundation/web` (no alias to configure)      |
| using another component library's own look           | `@flipova/foundation/providers/<name>` for the adapter |
| a Tailwind config that needs the tokens              | `@flipova/foundation/tokens`                           |
| writing your own provider or recipes                 | `/contract` and `/providers` (advanced)                |

### Compiled for the web

Every other entry point above is the React Native build: a web app has to alias `react-native` to `react-native-web` itself.
The `/web/*` entries are the same sources compiled for the web, so it needs nothing:

```tsx
import { Button, FlipovaProvider } from '@flipova/foundation/web';
```

| Sub-path                                                                       | Same code as                                                     |
| :----------------------------------------------------------------------------- | :--------------------------------------------------------------- |
| `/web`, `/web/ui`, `/web/contract`, `/web/providers`, `/web/providers/flipova` | the root, `/ui`, `/contract`, `/providers`, `/providers/flipova` |

`react-native` is compiled to `react-native-web` and a component's `.web.tsx` variant wins over its native file, so Vite, webpack
and Next.js (server rendering included) import it with no alias, no Babel plugin and no resolver setting. Peers: `react`,
`react-dom` and `react-native-web` (>= 0.21). Use one build per app: `/web/*` and the React Native entries are the same code
but two copies of it, each with its own provider context, so a `<FlipovaProvider>` from one is not seen by components of the
other. An app that also uses a library written against the React Native entries (`@flipova/frontend`, for one) imports the
React Native entries everywhere and aliases `react-native` to `react-native-web` in its bundler. gluestack, paper, tamagui and reusables are styled by the app's own toolchain and have no web
build here. `npm run web:check` verifies `dist/web` (no `react-native` import, and it server-renders as CommonJS and as an ES
module with `react-native` made unreachable).

### Breakpoints

The registry's `scale.breakpoints` (min-widths: `sm` 640, `md` 768, `lg` 1024...) are those of the components too:

```tsx
<Grid columns={{ base: 1, md: 2, lg: 3 }}>...</Grid>       // one column on a phone, three on a desktop
<HStack collapseBelow="md">...</HStack>                     // side by side from md up, stacked below
const bp = useBreakpoint();                                 // 'base' | 'sm' | 'md' | ...
const columns = useResponsive({ base: 1, lg: 4 });
```

`<VStack grow>` takes the space left in a row and lets its text wrap (a child of a row does not shrink by default in React
Native), and `<Image width="100%" aspectRatio={16 / 9}>` fills its column. Only a grid with per-breakpoint columns and a row with `collapseBelow` listen to the window. The grid is drawn as rows of
equal cells, with no percentage and no `calc()`, so it is the same on iOS, Android and the web.

### Fonts

The text recipes take the family of a role of the registry's `scale.fontFamilies`: `heading` for `Heading`, `body` for every
other text. On the web it is the `web` value (often `var(--font-sans)`, which the app's fonts stylesheet defines), on a phone the
`native` one; a value of `System` leaves the platform's own font. Icon glyphs keep the system font.

## The design is yours

The package ships **no brand and no theme names**: only a neutral starter (`light` and `dark`).
`adopt` copies it into `design/` and from then on the registries are your source of truth. The
components read colour **roles** (`primary`, `card`, `border`, `success`, ...), never theme ids, so
rename, add and recolour themes freely; a light/dark pair shares a `variant`
(`<FlipovaProvider variant="brand">`). A theme must define the roles the components read
(`REQUIRED_ROLES`); the GUI, `flipova-design check` on save, and the provider all name any that are missing.

- **Tokens** (`design/tokens.xml`): colour palettes, spacing, radii, type sizes and weights, shadows, opacity, motion.
- **Themes** (`design/themes.xml`): each theme maps roles to palette colours (`$ref.tokens.color.primary.600`) or to a literal colour.

### `npx flipova-design`: the editor

One command, no argument. It opens a local editor (nothing leaves your machine: it listens on 127.0.0.1 with a one-time
token) and everything the other commands do is in it:

- **Project**: is everything in order (documents valid, generated files up to date, environment right)? Each problem
  says what is wrong and has the button that fixes it. It also shows what an app still needs (`init`) and where things are.
- **Preview**: every component, drawn from the real recipes, in the theme you pick, updated as you edit.
- **Colours**, **Scales**, **Themes**: edit any shade or palette, spacing, radii, type sizes, and map every role of every
  theme to a colour with a picker.
- **Documents**: `manifest.xml`, `tokens.xml` and `themes.xml` as text, for what the pages above do not cover; the schema
  and the canonical index are shown read-only. Malformed XML is refused with its line, and the cursor goes there.
- **Commands**: `init`, `adopt`, `where`, `doctor`, `gen`, `check`, `verify`, `canonical`, `lint`, `pipeline`, with their
  options and what each printed. A flag that overwrites files asks for confirmation.
- Edits live in a working copy. **Save** validates first (determinism rules, XSD, required roles), then writes your XML,
  the canonical index and the generated files. **Revert** drops the working copy. A file changed on disk while the editor
  is open (a command, your text editor) is followed when you have nothing unsaved, and reported when you do.
- The preview needs the built package (`dist/`); the published package has it.

In a script or CI there is no terminal, so `npx flipova-design` alone prints the usage and exits 2; every command stays
available as `npx flipova-design <command>`.

Edits are made in the text of the XML (comments and layout are kept), so the diff is what a careful hand edit would give.

## The XML toolchain

Plain Node (>= 20, no dependency, no Python): `npx flipova-design` opens the editor; `npx flipova-design <command>` runs one command.

| Command                                | What it does                                                                                        |
| :------------------------------------- | :-------------------------------------------------------------------------------------------------- |
| `init`                                 | inject app-level wiring (Tailwind/PostCSS/CSS files, `design:*` scripts); never overwrites          |
| `adopt`                                | copy the registries into the project, rewrite the outputs into `theme/`, write `theme/provider.tsx` |
| `gui [--port N] [--no-open]`           | the visual editor, what `npx flipova-design` alone does (adopts and generates first if needed)      |
| `doctor`                               | check the install: one copy of React and of each native module, versions, peers                     |
| `help`                                 | print the commands and their options                                                                |
| `gen [--check]`                        | compile the registries into `design-theme.ts`, `config.ts`, `tokens.js`                             |
| `check`, `verify`, `canonical`, `lint` | determinism rules, canonical index, XSD                                                             |
| `pipeline`                             | gen, check, verify, lint                                                                            |
| `where`                                | print the resolved paths                                                                            |

`design/schema.xsd` is validated by a built-in validator for the subset of XML Schema the registries use;
a schema that uses anything else is refused when loaded rather than half-checked. Never hand-edit the
generated files; and `tailwind.config.js` holds no design value: it only wires `theme/tokens`.

```js
// tailwind.config.js (only needed for the gluestack / reusables providers, which use NativeWind classes)
const tokens = require('./theme/tokens');
module.exports = { presets: [require('nativewind/preset')], theme: { extend: tokens.theme } };
```

The flipova, Paper and Tamagui providers read `theme/design-theme.ts` directly; the gluestack and reusables
providers build their CSS variables at runtime from the same theme you pass to `<FlipovaProvider>`.

## How "identical" is tested

Parity is on the resolved style values, not on pixels. `npm test` runs the toolchain tests (including a real
adopt, a real GUI server driven over HTTP, and the XML edits), the boundary check, and the component tests:
Reusables classes resolved back to numbers and colours and compared with the recipes; the props handed to
Paper; the Tamagui configuration; every recipe on every theme (no undefined or NaN value); the 57 flipova
components rendered through react-native-web (interaction, accessibility attributes, the app's own theme
applied, no colour literal in their source); the six shared components of the four libraries rendered in
light and dark; and the natives each library gained rendered through its adapter. Not covered: rendering on a device, and the internals Paper imposes on its own Button and
Switch (ripple, switch geometry): what is guaranteed there is what is passed to them.

## Boundary with the frontend

Foundation is the bottom of the stack: primitives and the design. Layouts, sections, auth screens, mockups
and effects live in the frontend package, and foundation depends on no other `@flipova/*` package.
`npm run boundary` (run by `npm test` and CI) reads the imports and fails on: another `@flipova/*` import; a
frontend folder under `src/`; a layer importing one above it (`theme` < `contract` < `providers` <
`ui`, where `ui` reaches only the flipova provider); a provider importing another; an optional peer imported
outside its own provider; the flipova provider importing anything but `react` and `react-native`.

## Migrating from 2.x

- `@flipova/foundation` and `/ui` now export the **unified** components (`Button`, `Card`, ...). The gluestack
  catalogue (`Box`, `VStack`, `Accordion`, ...) moved to `@flipova/foundation/providers/gluestack/ui`.
- `createGluestackUIProvider` and `GluestackUIProvider` are there too; `<FlipovaProvider adapter={gluestack}>`
  replaces them for new code.
- The package no longer ships the `spring` theme; add your own with the GUI.
- `@flipova/foundation/tokens` is unchanged.

## The showroom

A living page for every component of the contract: the real component rendered with the provider and the theme you
pick, a playground whose controls come from its props, the code of an example, the props table, the sources of the
flipova implementation and of its recipe, and how each provider covers it (native, React Native, or the flipova
fallback). It is published with the documentation, under `/showroom/`.

```bash
npm run showroom:dev      # the showroom on http://localhost:5173, live
npm run showroom:build    # builds it into website/static/showroom (the docs build does it for you)
npm run showroom:gen      # rewrites the catalogue from the contract (and the stub of a new example)
```

The stage is a resizable viewport: drag its right edge, bottom edge or corner (or focus a handle and use the arrow keys,
Shift for bigger steps), type a width and a height, take a preset (Phone 390 × 844, Tablet 768 × 1024, Laptop 1280 × 800) or
swap the two. The component runs in an iframe of exactly that size, so what it draws is held inside it: media queries and
`useWindowDimensions` see the stage, and a modal, a drawer or a toast covers the stage, never the page. The full screen
button enlarges the stage to the whole screen (Escape leaves it) and puts the playground controls beside it.

Nothing is copied by hand: `showroom/src/generated/catalog.json` is read from `src/contract/types.ts` (props, types,
the options of each union) and the page shows the sources and the coverage of the real files and adapters, so they cannot
drift. Adding a component to the contract fails `npm run showroom:gen:check` (CI) until the catalogue is regenerated, the
component has a family in `scripts/generate/gen-showroom.js` and an example in `showroom/examples/<Name>.example.tsx`; the example
is the code the page shows, and it must render (`showroom/showroom.test.tsx`).

Each preview runs in a page of its own (an iframe), because a provider brings global styles of its own (tamagui) or
needs its own CSS (gluestack and reusables are styled by Tailwind classes, compiled here with `showroom/tailwind.config.js`).
On the web the showroom puts those classes on the DOM node itself instead of NativeWind: the look is the one of an app,
not a proof of NativeWind.

## Documentation

- [DOCS.md](DOCS.md): the maintainer guide (setup, architecture, tests, releasing, conformity).
- [COMPONENTS.md](COMPONENTS.md): the generated coverage table of the five providers.
- [The showroom](#the-showroom): every component, live, with its code, props and sources.
- Public documentation: `documentation/v1.1/` (French, written from the public templates of `flipova.assets` with
  `corral docs`) published as a Docusaurus site from `website/` (`corral docs docusaurus --repo foundation`).
- `npm run docs:check` keeps all of the above consistent with the code (see [DOCS.md](DOCS.md#11-public-documentation)).

## License

MIT © Flipova. Participation is governed by
[the Code of Conduct](.github/CODE_OF_CONDUCT.md).
