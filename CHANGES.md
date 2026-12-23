[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2FCHANGES.md)

# Changes

## 3.3.0

- **`style` on the layout and text components** (already merged, first released here): `Box`, `View`, `Center`, the stacks,
  `Grid`, `SafeAreaView`, `ScrollView`, `Pressable`, `Image`, `Text`, `Heading` and `Link` take an optional `style`, merged after
  the design. It is an escape hatch; the adapters that cannot honour it ignore it.
- **The fonts of the registry reach the components.** The recipes ignored `scale.fontFamilies`, so every component drew in the
  system font whatever the theme said. Text now takes the family of its role (`heading` for `Heading`, `body` for the rest): the
  `web` value in a browser, the `native` one on a phone, nothing when the value is `System`. Icon glyphs keep the system font.
  `font()` and `fontFamily()` are exported from `/contract`; the Reusables classes use `font-body` and `font-heading`, which the
  generated Tailwind preset already declares, so the paper, tamagui and reusables adapters draw the same families.
- **Breakpoints.** `Grid columns` takes one value per breakpoint (`{ base: 1, md: 2, lg: 3 }`), `HStack` takes
  `collapseBelow` (a row from that breakpoint up, a column below; honoured by the flipova, gluestack, tamagui and reusables
  stacks), and `useBreakpoint()` and `useResponsive()` give the same logic to an app. The breakpoints are those of the registry
  (`scale.breakpoints`). Only the components that use them listen to the window. The pure functions (`breakpointAt`,
  `resolveResponsive`, `isBelow`, `hstackDirection`) are in `/contract`.
- **`Grid` is the same on a phone.** Its cells had a `calc()` maximum width, which React Native does not understand: on iOS and
  Android a row of cells plus its gaps overflowed. The grid is now rows of equal `flex: 1` cells, the last row padded with
  empty cells; `gridRecipe` returns `columns`, `rows`, `row` and `cell`.
- **`grow` on the stacks.** A child of a row does not shrink below its content in React Native, so a long text next to an
  avatar or a button pushed the row, and the page, wider than a phone. `<VStack grow>` (or `HStack`) takes the space left in
  its row and lets its text wrap (`flexGrow: 1`, `flexShrink: 1`, `minWidth: 0`); honoured by every adapter.
- **`wrap` on the stacks.** `<HStack wrap>` lets its children go to the next line when they do not fit (a row of links or
  buttons on a phone); honoured by every adapter.
- **Fluid images.** `Image` takes `width` and `height` as a length or a share of the parent (`'100%'`) and an `aspectRatio`,
  so `width="100%" aspectRatio={16 / 9}` fills its column and keeps its shape. A fixed width is capped at the width of the
  parent: an image no longer overflows a narrow screen.
- **Bundled images.** `Image` and `ImageBackground` take an `ImageSource`: an address as before, or a bundled asset as the
  bundler gives it (a number from Metro on iOS and Android, an object with its `uri` from Metro on the web), so an Expo app shows the images of `@flipova/assets`
  without hosting them. `toImageSource()` is exported from `/contract` for adapters.
- **No warning on the web from `Skeleton`**: its pulse asks for the native driver on iOS and Android only.
- **README**: what the package is (React Native components, rendered on the web by react-native-web; `/web` is the same code
  compiled ahead), why one app uses one build, and the new breakpoints and fonts.

## 3.2.0

- **One command: `npx flipova-design` opens the editor, and the repository is reorganised.**
  - _The editor does it all._ Without an argument, a terminal opens it (a script or CI gets the usage and exit code 2, so nothing
    starts a server unattended; `npx flipova-design --no-open --port N` still works). Pages: **Project** (the saved documents
    valid? generated files up to date? environment right? each problem with the button that fixes it, the app wiring `init` adds,
    where things are), **Preview**, **Colours**, **Scales**, **Themes**, **Documents** (`manifest.xml`, `tokens.xml`, `themes.xml`
    as text, malformed XML refused with its line; the schema and the index read-only) and **Commands** (every command with its
    options and its output; a flag that overwrites files asks to be confirmed). The first run adopts the starter themes and
    generates `theme/`. A file changed on disk under the editor is followed when nothing is unsaved, reported otherwise.
    The server runs commands through `cli/bin.js` with only the flags a command declares, and the page now has a policy without
    inline script (its modules are served from a fixed list). New command `flipova-design help`; `adopt --force` is available.
  - _`cli/`._ `design/tools/` becomes `cli/`: `commands/` (one file per command, listed once in `commands/index.js`, which the
    help, the editor and the dispatch all read), `core/` (XML, XSD, generation, rules, lint, doctor), `gui/` (server, working
    copy, preview, project health; `page/` is plain ES modules, no build step), `templates/` (what `init` and `adopt` write).
    `design/` holds only the XML documents. The `flipova-design` command is unchanged.
  - _`src/`._ `components/` becomes `src/` and the entry point `index.ts` moves into it (the published sub-paths and `dist/`
    are unchanged). Scripts are grouped into `scripts/guards/`, `scripts/generate/` and `scripts/ci/`. The showroom owns its
    Tailwind config; the root `postcss.config.js`, `globals.css` and `gluestack-ui.config.json` (a path on one developer's
    machine) are removed, `nativewind-env.d.ts` moves into `src/`.
  - _A map that cannot drift._ `scripts/guards/check-layout.js` holds one table: what every root entry is for and what is
    allowed inside `src/`, `cli/`, `design/`, `build/` and `scripts/`. It fails on anything not listed and writes the map in
    `DOCS.md` and the `README.md` of each closed directory (`npm run layout:update`, `layout:map`).
  - _Documentation v1.2_ (03/12/2026): the editor guide, the reference (`help`, `adopt --force`, `--sync-version`, `--verbose`),
    the contribution guide (new layout), the FAQ, the release notes, Node 20.
- **Optimisation of the package (one package, no split).**
  - _Per-component bundling:_ every unified component is wired to its own flipova implementation, so importing `Button` costs
    about 3.7 kB gzip (it cost 13.3 kB, as much as the 57 components). `FlipovaProvider`'s `adapter` is now optional: without
    one, flipova's components and the bundled theme are used.
  - _A library cannot take the app down:_ a component of an adapter that throws is replaced by flipova's, `onComponentError`
    reports it; `warnOnFallback` lists what flipova serves. A theme with a missing role, an unknown theme or a missing token
    throws in development with the file and the command to fix it, and falls back to the starter in production.
  - _Packaging:_ `sideEffects: false`, ESM and CommonJS types split (`.d.mts` / `.d.ts`), `typesVersions` (the sub-paths resolve
    with `moduleResolution: node`), `type: commonjs`, `engines.node >=20` (was 22), no `browser` condition (it forced the
    CommonJS build on web bundlers: they now get the ES modules), sourcemaps without sources (the package halves).
  - _New command:_ `npx flipova-design doctor` finds two copies of React or of a native module, versions out of range, a provider's
    missing peers, a missing `react-dom`, and says what to do.
  - _Guards:_ `npm run build` now ends with `deps:check`, `web:check`, `publint`, `attw`, `size:check` and `api:check` (`build:only`
    skips them); `npm test` no longer needs `dist/` (it failed in CI, which tests before it builds), and runs `knip`,
    coverage thresholds, and a server-render test of all 57 examples. `lint` caps the warnings, and `any` is an error outside the
    vendored catalogue.
  - _Cleanup:_ 10 unused dev dependencies, 3 dead accordion files, unused exports, a `@ts-nocheck` (one targeted suppression
    left). `eslint.config.js` becomes `eslint.config.mjs`.
- **Alerts and toasts: a new look.** No border, no transparent tint, no side bar any more: a solid card in the theme's own colour
  (`muted` for an alert, `popover` and a soft shadow for a toast, light and dark) and one coloured element, a round badge with a
  mark (`i`, `✓`, `!`, `✕`), the way a social app's notifications look. `FeedbackRecipe` gains `icon`, `glyph` and `content`; new
  `feedbackMark` and `onColor` (white on the badge unless it is so light that white falls under 3:1). _Breaking for a recipe's
  reader:_ a plain toast's `accent` is now the brand colour (it was the border colour).
- **Structure.** One place for the web compilation rules, `build/web.ts`, read by vitest, the showroom and tsup (they each carried
  a copy of the aliases, the extensions and the JSX plugin). `test-support/` becomes `build/stubs/`, `vitest.setup.ts` moves to
  `build/`. New `npm run layout:check` (in `npm test`): every entry at the root is listed with its purpose, a new one fails. DOCS.md has
  the repository map and its rules. The showroom shows the web import next to the React Native one.
- **Compilation for the web.** New exports `@flipova/foundation/web`, `/web/ui`, `/web/contract`, `/web/providers` and
  `/web/providers/flipova`: the same sources compiled with `react-native` rewritten to `react-native-web` and the `.web.tsx` variants
  first, so a web app (Vite, webpack, Next.js, server rendering) needs no alias, Babel plugin or resolver setting. `react-dom` is a new
  optional peer. `npm run web:check` (in `npm test`) fails on a `react-native` import in `dist/web` or when it does not server-render.
  `npm run build` now empties `dist/` first. The providers with a native module have no web build.
- **Audit: dependency model, React / React Native mixing, security.** _Breaking for some apps, see below._
  - `react` becomes `>=19.0.0 <20` and `react-native` `>=0.78.0` (they were `>=18` and `>=0.72`, never tested together: the
    package is built and tested with React 19.3 and React Native 0.88). react-native-web goes from 0.19 (which accepts React 18 only)
    to 0.21.
  - **`react`, the native modules and `react-native-web` are no longer dependencies.** `react-native-reanimated`,
    `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-svg`, `@react-native-community/datetimepicker` and
    `react-native-web` are optional peers (the app owns the one copy; an app using only flipova installs none of them).
    `npm run deps:check` (in `npm test`) fails when the built package imports something undeclared, when a native module or React is a
    dependency, when a name is both, or when a dependency is imported by nothing.
  - 15 dependencies nobody imported are removed (`@dnd-kit/*`, `@radix-ui/*`, `motion`, `lottie-react`, `qrcode`, `zustand`, `immer`,
    `lucide-react`, `react-aria`, `class-variance-authority`, `csstype`, `@gluestack/ui-next-adapter`…). `@gluestack-ui/core` goes from
    4.0.0-alpha to 5.x. `@types/react-native` (an empty stub) is removed.
  - `npm audit`: 0 vulnerabilities for the package (was 9, one high: `ws`) and for `website/` (was 24, 17 critical: `serialize-javascript`,
    `uuid`, `websocket-driver`, `tinypool`, through overrides).
  - **Hooks.** The gluestack `TabsList` called hooks conditionally (5 violations of the rules of hooks) and four effects had missing or
    superfluous dependencies: fixed. `rules-of-hooks` and `exhaustive-deps` are now lint errors (the React Compiler rules of
    eslint-plugin-react-hooks 7 are warnings).
  - **Web.** The gluestack web provider (`index.web.tsx`) did not export `createGluestackUIProvider` nor the theme contexts that the adapter
    imports (a crash on web bundlers only) and called `classList.remove` with an empty string, which browsers reject: both fixed, and a test
    compares the exports of the two variants. The test and showroom resolvers take a library's `.web.js` first, as a web bundler does
    (react-native-web 0.21's `findNodeHandle` throws on the native file).
  - Dead imports and statements removed; the documentation (README, DOCS.md, public documents v1.1) states the supported versions, the
    dependency model and the new troubleshooting entries.

- **Showroom: a bigger, resizable stage, with full screen.** The stage is an iframe of exactly the size of the viewport you
  choose (drag handles with keyboard support, width and height fields, Phone / Tablet / Laptop presets, swap, reload, open on its
  own, full screen with Escape), so overlays, media queries and window dimensions are held inside it. The playground controls and
  the JSX moved from the preview page to the showroom (the preview only renders the props it receives). New layout: dark sidebar,
  provider segmented control, family-grouped home, copyable import. Three React Compiler lint errors of the showroom are fixed.
- **The showroom: a living page for all the components.** `npm run showroom:dev` / `showroom:build`. For each of the 57
  components of the contract: the real component rendered with the provider (flipova, gluestack, reusables, paper, tamagui)
  and the theme (light/dark, every variant) you pick, a playground whose controls are generated from its props, an
  example whose code is the file that runs, the props table, the sources of the flipova implementation and of its
  recipe, and how each provider covers it. The catalogue is generated from the contract (`npm run showroom:gen`,
  guarded by `showroom:gen:check` in the `codegen` step of CI); sources and coverage are read from the real files and
  adapters at build time. A component added to the contract fails the check until it has a family and an example, and
  every example is rendered by `showroom/showroom.test.tsx`. Each preview runs in its own iframe (a provider injects global
  styles). The docs job builds the showroom into `website/static/showroom` and the Pages job publishes it under
  `/showroom/`, with a link in the navbar. The website lockfile is synchronised (`npm ci` was failing on it).
- **Release system, one branch.** The pipeline (`.github/workflows/release.yml`) is now the Corral model (fingerprinted, no
  repository-specific step); what proves foundation fit to ship lives in `package.json`: `ci:verify` (`scripts/ci-verify.js`) and
  `ci:deliver`. The version is the git tag, stamped into the manifest inside the runner. DOCS.md sections 7 and 8 describe
  `corral release plan | run | promote | resume | doctor | migrate | gui`; the branch ladder is retired.

Versions follow SemVer with the channels `alpha → beta → rc → stable` (see [DOCS.md](DOCS.md#8-releasing-with-corral)).

## 3.0.0 (breaking)

A new architecture: one UI contract, five providers, themes that belong to the app.

### Added

- **The contract** (`@flipova/foundation/contract`): props and pure recipes for **57 components** (the whole
  gluestack catalogue). A recipe turns a resolved theme into exact style values; every provider applies them.
- **The unified `ui`** (`@flipova/foundation` and `/ui`): `import { Button } from '@flipova/foundation'` renders the
  component of the library chosen in `<FlipovaProvider adapter={…}>`, and falls back to flipova's when that library
  does not have it (or when no provider is mounted).
- **Providers**: `flipova` (all 57, React Native only), `gluestack`, `reusables`, `paper`, `tamagui`; each is an
  optional peer dependency loaded only from its own sub-path.
- **`providers/rn-base`**: the 14 components that are React Native itself, served by every adapter.
- **`COMPONENTS.md`**: generated coverage table, kept honest by `components/alignment.test.ts` (every directory of the
  gluestack catalogue is mapped to a contract name, flipova has all of them, `ui` exports all of them, adapters
  declare only known names).
- **`flipova-design gui`**: a local web editor for the XML registries (colours, scales, themes, roles, preview).
- **`flipova-design adopt`**: copies the registries into the app, which then owns its design system.
- **Boundary check** (`npm run boundary`): layers, optional peers, no `@flipova/*` import, no frontend folder.
- **Public documentation** (`documentation/`, `website/`): 8 documents from the `flipova.assets` public templates, published as a Docusaurus site by the `docs` step of `ci/ci.yml` (built on every pull request, published by `release.yml` after a stable delivery; no second workflow).
- **Docs ↔ code guard** (`npm run docs:check`, in `npm test`): documentation that disagrees with the code fails CI.

### Fixed

- Peer dependencies: `react-native` is now declared (required); `nativewind` and `lucide-react` are optional.
- `package-lock.json` is back in sync with `package.json` (`npm ci` works).
- Documentation named the provider prop `registry`; it is `theme`.

### Changed (breaking)

- Themes are no longer shipped: the package carries only a neutral `light` / `dark` starter. Your themes live in your
  app's `design/` and generate into `theme/`.
- The gluestack catalogue moved from `components/ui/*` to `components/providers/gluestack/ui/*`
  (sub-path `@flipova/foundation/providers/gluestack/ui`).
- `components/ui` is now the unified layer; import components from the root or `/ui`.
- Python tooling and `design/documentation.xml` removed; the toolchain is Node only.

### Migration

1. Run `npx flipova-design adopt`, then `npx flipova-design gen`.
2. Wrap the app: `<FlipovaProvider adapter={…} theme={designTheme}>` (`adopt` writes `theme/provider.tsx`).
3. Replace imports of gluestack components by the unified ones, or by the `/providers/gluestack/ui` sub-path.
4. Install the optional peer of the provider you choose (react-native-paper, @tamagui/core, @rn-primitives/switch…).

### Known limits

- Four gluestack modules (bottomsheet, date-time-picker, image-viewer, slider) cannot be loaded by the test
  environment, so they are served by flipova; others still fall back where no verified wrapper exists yet.
- Parity is checked on resolved style values, not on pixels; nothing is rendered on a device.
- Icon is a text glyph (no SVG); Calendar and DateTimePicker work on dates only (`YYYY-MM-DD`).

## 2.4.4

Last release of the 2.x line (gluestack components + registry-driven theming pipeline).
