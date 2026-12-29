[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2FDOCS.md)

# @flipova/foundation — documentation

Foundation is the bottom layer of the Flipova stack: a provider-agnostic UI contract, five providers, and the
toolchain that turns your XML design registries into theme files. No layout, no frontend, no account logic lives here.

1. [What it is](#1-what-it-is)
2. [Install and first setup](#2-install-and-first-setup)
3. [Using the components](#3-using-the-components)
4. [Theming: the registries and the GUI](#4-theming-the-registries-and-the-gui)
5. [Providers and coverage](#5-providers-and-coverage)
6. [Architecture and rules](#6-architecture-and-rules)
7. [Working on foundation: tests and CI](#7-working-on-foundation-tests-and-ci)
8. [Releasing with Corral](#8-releasing-with-corral)
9. [Conformity with Corral](#9-conformity-with-corral)
10. [Troubleshooting](#10-troubleshooting)
11. [Public documentation](#11-public-documentation)

## 1. What it is

| Piece        | Where             | What it is                                                                                                        |
| ------------ | ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| Contract     | `src/contract`    | Props of 57 components and one pure **recipe** per visual component: theme in, exact style values out.            |
| Providers    | `src/providers/*` | Adapters that hand the recipes' values to a library: `flipova`, `gluestack`, `reusables`, `paper`, `tamagui`.     |
| Unified `ui` | `src/ui`          | `import { Button } from '@flipova/foundation'`: renders the chosen provider's component, falls back to flipova's. |
| Theme        | `src/theme`       | Generated from **your** XML registries (`design/`). The package ships only a neutral starter.                     |
| Toolchain    | `cli`             | `flipova-design`: adopt, gen, check, verify, lint, pipeline, gui. Node only, no dependency.                       |

Design rule: the recipes are the single source of the design. Providers never invent a value; parity between providers
is tested on **resolved values** (colours, radii, spacings, sizes), not on pixels.

## 2. Install and first setup

```bash
npm install @flipova/foundation react react-native
# plus the optional peer of the provider you choose, e.g.:
npm install react-native-paper            # or @tamagui/core, or @rn-primitives/switch
# gluestack also needs the native modules its components use (one copy, yours):
npx expo install react-native-reanimated react-native-gesture-handler react-native-safe-area-context react-native-svg @react-native-community/datetimepicker
# on the web: npm install react-native-web
```

Supported: React 19 (`>=19.0.0 <20`) and React Native `>=0.78` (tested with React 19.3 and React Native 0.88), react-native-web
`>=0.21` on the web. Outside that range nothing is tested. `react` and `react-native` are **peers, never dependencies**: an app must
have exactly one copy of each (two copies of React are an "Invalid hook call").

```bash
npx flipova-design adopt     # copies the registries into ./design: from now on the app owns its design system
npx flipova-design gen       # compiles tokens + themes -> theme/design-theme.ts, config.ts, tokens.js
```

`adopt` also writes `theme/provider.tsx`. Mount it once at the root of the app:

```tsx
import { AppThemeProvider } from './theme/provider';

export default function App() {
  return <AppThemeProvider mode="system">{/* your app */}</AppThemeProvider>;
}
```

## 3. Using the components

```tsx
import { Button, Card, Heading, Text, VStack } from '@flipova/foundation';

<Card>
  <VStack space="4">
    <Heading level={2}>Welcome</Heading>
    <Text>Same props whatever the provider.</Text>
    <Button onPress={save}>Save</Button>
  </VStack>
</Card>;
```

- Choose the library in the provider: `<FlipovaProvider adapter={paper} theme={designTheme}>`.
  Adapters are imported from their own sub-path (`@flipova/foundation/providers/paper`…): only that sub-path imports
  the library.
- A component the library does not have is served by flipova, so there is never a hole. `coverageOf(adapter)` tells
  which are native; [COMPONENTS.md](COMPONENTS.md) is the full table.
- Straight to one library: import from the provider sub-path
  (`@flipova/foundation/providers/gluestack/ui` is the whole gluestack catalogue).
- Props are the same everywhere (`src/contract/types.ts`). `space` is a step of the spacing scale (`"4"` = 16).
- Icon is a text glyph; Calendar and DateTimePicker work on `YYYY-MM-DD` strings; `Portal` content is drawn by the
  flipova provider's host.

## 4. Theming: the registries and the GUI

Your design lives in four XML files in `design/` (`tokens.xml`, `themes.xml`, `manifest.xml`, `schema.xsd`). The package
imposes no theme. A theme must define the 27 required colour roles (`REQUIRED_ROLES`); a missing role is refused, naming it.

| Command                                                | Does                                                                             |
| ------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `npx flipova-design adopt`                             | Copy the registries into the app.                                                |
| `npx flipova-design` (or `gui [--port N] [--no-open]`) | The local web editor: documents, themes, preview and every command (see below).  |
| `npx flipova-design gen [--check\|--list]`             | Compile registries → `theme/` files; `--check` fails if they drifted.            |
| `npx flipova-design check [--list-rules]`              | Determinism rules + XSD.                                                         |
| `npx flipova-design verify`                            | The committed canonical index matches the registries.                            |
| `npx flipova-design lint`                              | XSD-validate every registry file.                                                |
| `npx flipova-design pipeline`                          | gen, check, verify, lint.                                                        |
| `npx flipova-design where`                             | Print the resolved paths (diagnostics).                                          |
| `npx flipova-design doctor`                            | Check the install: one copy of React and of each native module, versions, peers. |

**The editor** (`npx flipova-design`, no argument; `gui` is the same thing with options) serves a page on `127.0.0.1` with a
token in the URL; nothing leaves the machine. Pages: Project (health of the saved files, each problem with the button that
fixes it, app wiring, where things are), Preview (components rendered with the theme, light/dark), Colours (palettes, shade
generator), Scales (spacing, radii, font sizes…), Themes (roles per theme, add/remove), Documents (the three XML files as
text, the schema and the index read-only) and Commands (every command with its options and its output). Edits stay in a
working copy until **Save**; **Validate** runs the same checks as CI on a temporary copy; **Revert** drops the working copy.
Save validates first, then writes the registries and regenerates `theme/`. The Project and Commands pages read the files
on disk, so they say when you have unsaved changes. A file changed on disk under the editor is followed when nothing is
unsaved and reported otherwise.

How it is built (`cli/gui/`): `server.js` is the HTTP layer (loopback, token, fixed list of documents, pages and commands, a
policy without inline script), `workspace.js` the working copy, `project.js` the health checks and the command runner, and
`page/` plain ES modules with no build step. It runs commands through `cli/bin.js` as a terminal would and passes only the
flags the command declares in `cli/commands/`, so the editor cannot do anything the command line cannot. Without a terminal
(a script, CI), `npx flipova-design` prints the usage and exits 2: nothing starts a server unattended.

## 5. Providers and coverage

| Provider  | Native | of which the library's own | of which React Native's | Served by flipova |
| --------- | -----: | -------------------------: | ----------------------: | ----------------: |
| flipova   |     57 |                         43 |                      14 |                 0 |
| gluestack |     31 |                         31 |                       0 |                26 |
| reusables |     31 |                         19 |                      12 |                26 |
| paper     |     31 |                         17 |                      14 |                26 |
| tamagui   |     32 |                         20 |                      12 |                25 |

Regenerate the table after touching an adapter: `npm run components:doc`. The test `src/alignment.test.ts`
fails when the table, the catalogue, the contract, flipova or the unified `ui` disagree.

## 6. Architecture and rules

### Runtime behaviour and the package contract

- **No adapter needed.** `<FlipovaProvider>` without `adapter` serves flipova's components, each wired to its own
  implementation in `ui/index.ts` (`createUi('Button', FlipovaButton)`), with pure-call annotations: an app bundles the
  components it imports. A budget in `npm run size:check` keeps it so (a `Button` is 3 to 4 kB gzip).
- **A library cannot take the app down.** A component an adapter provides runs inside a boundary: if it throws, flipova's
  component is drawn and `onComponentError(name, provider, error)` is called (development also logs it). `warnOnFallback`
  lists once the components flipova serves for the chosen library.
- **A hole in a registry is a development error, not a production crash.** `resolveTheme` and `px` throw in development
  with the file to edit and the command to run; in production the bundled starter fills the missing role, token or theme,
  silently. `isDev` (`src/contract/dev.ts`) decides.
- **The package contract is checked at the end of `npm run build`**: `deps:check` (what is imported is declared), `web:check`
  (`dist/web` stands alone and server-renders), `publint` and `attw` (the `exports` map resolves, with types, for CommonJS,
  ESM, bundlers and the legacy `node10` resolution), `size:check` (budgets) and `api:check` (a snapshot of the public names).
  `sideEffects` is `false`, so bundlers drop what is unused; the sourcemaps carry no sources (the sources are published).
- **Decisions.** Why recipes (one design, five libraries, parity tested on values); why `react` and the native modules are peers
  (one copy per app); why `/web/*` is a second build, not a condition (a web app that imports a native provider next to the
  web ui would load two contracts: `browser` stays unused until every provider has a web build); why the adapters are not
  shaken out of the package (an adapter is a registry, so it is `/* @__PURE__ */` and only kept when imported).
- **The gluestack catalogue** (`src/providers/gluestack/ui`) is copied from gluestack-ui, adapted to the contract
  (hooks, web variants, accordion and tabs fixes of the audit). It is excluded from the strict `any` rule and from `knip`'s export
  check; its web variants (`index.web.tsx`) are real, picked by web bundlers. Update it by diffing a fresh `npx gluestack-ui`
  copy against the folder, never by overwriting.

### Repository map

Where a thing goes, so that nothing is added "next to" something else to make it work. This map is **generated** from
`scripts/guards/check-layout.js` (`npm run layout:update`) and checked by `npm run layout:check`; every directory below that
is closed also has a `README.md` with its own table.

<!-- layout:start -->

```
# The package (what is published)
src/                  PUBLISHED. The library: the contract, the providers, the unified components, the generated theme
  index.ts            the package entry point (the unified layer)
  contract/           types and recipes: what a component looks like, as pure functions of the theme
  providers/          the provider and one folder per library (flipova, gluestack, reusables, paper, tamagui)
  ui/                 the unified components: one name, whichever library is chosen
  theme/              design-theme.ts, generated from the registries by `gen`
  alignment.test.ts   every component of the contract exists in every provider (writes COMPONENTS.md)
  nativewind-env.d.ts the NativeWind types the gluestack sources need
design/               The XML design documents the theme is built from: what `adopt` copies into an app
  manifest.xml        where the registries are, where the outputs go, the determinism rules
  tokens.xml          the raw values: colours, spacing, radii, type, shadows, motion
  themes.xml          the themes and the token each colour role uses
  schema.xsd          the schema the three files must satisfy
  canonical.index.txt the sorted index of the registries (`verify` detects drift with it)
cli/                  PUBLISHED. flipova-design: the one command (it opens the editor) and the commands behind it
  bin.js              the entry: picks the command, opens the editor when there is none
  context.js          where the package, the project, the registries and the outputs are
  commands/           one file per command, and index.js: the list the help, the editor and the dispatch share
  core/               the logic on the registries: XML, XSD, generation, rules, lint, doctor (no I/O choices here)
  gui/                the editor: server.js (HTTP), workspace.js (the working copy), preview.js, project.js, page/ (the UI)
  templates/          the files `init` and `adopt` write into an app
  test/               the toolchain tests (not published)

# How it is built, checked and shown
build/                How it compiles: the web rules (web.ts), the native stand-ins (stubs/) and the test setup
  web.ts              the single source of the web compilation rules, read by vitest, the showroom and tsup
  stubs/              stand-ins of native modules, each with its reason in its header
  vitest.setup.ts     the test setup
scripts/              Scripts, grouped by what they do, each runnable on its own
  guards/             checks that fail CI: boundary, deps, web, size, api, consumer, layout, docs (and their tests)
  generate/           generators of committed files (the showroom catalogue)
  ci/                 everything CI runs, in one list (ci-verify.js)
  translate-badges.cjsthe Translate badge at the top of every Markdown file (copied from Corral, checked by the codegen step)
showroom/             The living page of every component (Vite); examples/ has one hand-written file per component
website/              The documentation site (Docusaurus), generated from documentation/
documentation/        The public documents, in French, versioned

# Repository conventions and what Corral writes
ci/                   The CI contract (ci.yml), written by Corral
.github/              Workflows, issue templates, Dependabot: generated by Corral
.vscode/              Editor settings
package.json/         npm
package-lock.json/    npm
tsconfig.json/        TypeScript
tsup.config.ts/       The package build (tsup looks for it here)
vitest.config.ts/     The tests (vitest looks for it here)
eslint.config.mjs/    ESLint
.gitattributes/       git
.gitignore/           git
.npmrc/               npm
.prettierignore/      Prettier
.prettierrc.json/     Prettier
corral.product.json/  Corral: the product
corral.release.json/  Corral: the release
ENVIRONMENT.md/       Corral: the environment
SETUP.md/             What is set by hand, once, outside this repository
CHANGES.md/           The changelog
COMPONENTS.md/        Generated: the components and their coverage per provider
DOCS.md/              The maintainer documentation (it holds the map below)
README.md/            The entry document
LICENSE/              The license
```

<!-- layout:end -->

Rules that keep it that way:

- **One place per concern.** Web compilation lives in `build/web.ts` and nowhere else; a tool that needs a rule imports it. A
  fix made in only one of vitest, the showroom or tsup is a bug in the layout, not a fix.
- **A stand-in is a file in `build/stubs/`, with the reason in its header**, not a branch in a component.
- **The root and the code directories are closed.** `npm run layout:check` (in `npm test`) fails on a file or folder that is not
  in the map, at the root and inside `src/`, `cli/`, `design/`, `build/` and `scripts/`: put it where it belongs, or give it a
  line in `MAP` with its reason.
- **One command per file.** A command of `flipova-design` is a file in `cli/commands/` listed in `cli/commands/index.js`;
  the help, the editor (which lists and runs them) and `bin.js` read that list, so there is nothing else to update.
- **Generated files say so** and have a `:check` twin in CI (`design:gen:check`, `showroom:gen:check`, `layout:check`,
  `corral ci check`).

`npm run boundary` enforces: layers `theme < contract < providers-core < provider/<lib>`; the unified `ui` imports only
core, flipova, contract and theme; a provider never imports another provider nor `ui`; the flipova provider imports only
`react` and `react-native` (and has no colour literal); optional peers are imported only in their own provider; no
`@flipova/*` import and no frontend folder name under `src/`.

**Dependency model** (`npm run deps:check`, part of `npm test`, reads the built `dist/`). What the published package imports must be
declared, in the right place:

- `react`, `react-native` are required peers; the native modules (reanimated, gesture-handler, safe-area-context, svg,
  datetimepicker), `react-native-web`, `nativewind` and `expo-*` are optional peers. None of them is ever a dependency, so an app
  never gets a second copy of a native module.
- `dependencies` are the pure-JavaScript libraries the gluestack catalogue is built on (`@gluestack-ui/core`, `@gluestack-ui/utils`,
  `@gorhom/bottom-sheet`, `@legendapp/motion`, `@expo/html-elements`, `tailwind-variants`) and four modules the gluestack packages
  import without declaring them (`clsx`, `dom-helpers`, `react-stately`, `tailwind-merge`: listed with their reason in
  `scripts/guards/check-deps.js`). A dependency nothing imports, or a name that is both dependency and peer, fails.
- The root, `/ui`, `/providers` and `/providers/flipova` reach only `react` and `react-native`.
- `dist/web` (the `/web/*` exports) is the same four entry points plus `/contract`, compiled by the second `tsup` config: a plugin
  rewrites `react-native` to `react-native-web` (`noExternal: ['react-native']` is what lets the plugin see it, tsup otherwise
  externalises every peer first) and `resolveExtensions` puts `.web.tsx` first. `npm run build` empties `dist/` then runs both
  configs (they used to race on `clean`). `npm run web:check` fails on a `react-native` import in `dist/web` or when it does not
  server-render.

Adding a component: types + recipe in `contract`, implementation in `providers/flipova/components/<Name>.tsx`,
`createUi('<Name>')` in `ui/index.ts`, mapping in `alignment.test.ts` if it comes from the gluestack catalogue, then
`npm run components:doc`.

## 7. Working on foundation: tests and CI

```bash
npm ci
npm run typecheck && npm run lint && npm run format:check
npm run build
npm test            # design toolchain, boundary, components (vitest, react-native-web)
```

`npm test` = `design:test` + `boundary:test` + `boundary` + `deps:check` + `docs:test` + `docs:check` + `vitest run`. The two React hook rules
(`rules-of-hooks`, `exhaustive-deps`) are lint **errors**; the React Compiler rules of eslint-plugin-react-hooks 7 stay warnings
(Reanimated's `shared.value = x` is reported as a mutation). `npm audit` must report nothing, for the package and for `website/`.

The pipeline (`.github/workflows/release.yml`) is the **Corral model**: the same file in every repository, with no logic of
its own, stamped with a fingerprint on its first line (`# corral-pipeline v4 kind:node ci:… sha256:…`). It also checks itself: an `integrity` job fails any pull request that edited it (Dependabot included), `corral release doctor --fix` regenerates it. Jobs: `integrity`, `verify` (node 22:
`npm ci`, then `npm run ci:verify`), `security` (CodeQL), `deliver` (release tags only), `summary`. Everything specific to
foundation lives in `package.json`, not in the YAML:

- `ci:verify` = `node scripts/ci/ci-verify.js` (lint, format, types, build, tests, design registry up to date, design pipeline,
  `npm pack --dry-run`; every step runs, the exit code says if any failed). Add a check there.
- `ci:deliver` = `npm run deploy --` (npm trusted publishing with provenance; receives `--tag <channel>`).

A change is verified **once**, on its pull request; only a release tag starts a run on push. Do not edit the YAML by hand:
`corral release doctor` compares it with the model and `corral release doctor --fix --merge` rewrites it.
(Dependabot's `github-actions` ecosystem edits this file too: that counts as drift. Bump the actions in Corral's model instead.)

Test environment notes: `react-native` is aliased to `react-native-web` (0.21: its `findNodeHandle` throws, so the test and showroom
resolvers take a library's `.web.js` file before its `.js`, as a web bundler does); stand-ins in `build/stubs/` replace modules that
cannot load there (nativewind, react-native-svg, safe-area-context, react-native-reanimated, @legendapp/motion). Animation
is therefore not verified.

## 8. Releasing with Corral

**One branch.** `main` is the only long-lived branch. A version is a **tag** (`@flipova/foundation@X.Y.Z`); `alpha`, `beta`,
`rc` and stable are tags on the **same commit**, published under the npm dist-tags `alpha`, `beta`, `rc` and `latest`.
Promoting is a new tag: no branch, no pull request, nothing that can diverge. The version lives in the tag only: the
pipeline stamps it into `package.json` inside the runner (nothing is committed), so the manifest is never edited by hand and
can never disagree with the tag.

```bash
corral release status --repo foundation                        # version, last run, pipeline file, workflow, leftover branches
corral release plan --repo foundation --bump minor --stage alpha    # every check, nothing touched
corral release run  --repo foundation --bump minor --stage alpha    # tag -> pipeline -> npm -> GitHub release
corral release promote --repo foundation                       # next rung (beta, rc, stable) on the SAME commit
corral release rollback --to @flipova/foundation@2.4.4 --repo foundation --dry-run   # return to an earlier STABLE version: its content is republished as the next patch (nothing is deleted)
corral release resume  --repo foundation                       # finish after a failure or an approval
corral release gui                                             # the same, with graphs, in the browser
```

Before tagging, the plan checks — and refuses if one is red: the pipeline file **at the commit to tag** is the model (a tag runs
the file of the commit it points to, so a fix made afterwards cannot help it), the workflow is enabled, `package.json` has
`ci:verify` and `ci:deliver`, the tag and the npm version are free, and the ladder is respected (the previous rung was
delivered). Corral creates the **tag** only; the pipeline creates the GitHub release once npm has the package, so a release
can no longer exist without a delivery. A failure is reported with its job and step and finished with `corral release resume`
(each step is read back from GitHub and npm: nothing is re-tagged).

Getting work onto `main`: `corral script run ship --set repo=foundation --set message="feat: …"` moves the uncommitted changes
to a work branch, pushes it, opens the PR to `main` and merges it when CI is green. Hotfix: the same, then
`corral release run --repo foundation --bump patch --stage stable --skip-ladder`.

Moving from the old ladder (once): `corral release doctor --fix --merge --repo foundation` (the model), then
`corral release migrate foundation` (dry-run: which of `dev`, `alpha`, `beta`, `rc` are fully contained in `main`) and
`corral release migrate foundation --confirm foundation`. The npm trusted publisher is bound to the workflow **file name**
(`release.yml`): do not rename it (`npm trust github flipova/foundation --file release.yml --allow-publish`).
`corral promote`, `corral align` and the `promote-next` / `foundation-release` scripts are deprecated and will be removed.

## 9. Conformity with Corral

Read-only first, then repair what needs a decision.

```bash
corral doctor --repo foundation                 # anomalies: unpushed, diverged, missing LICENSE/README/ENVIRONMENT.md/pipeline
corral conform --repo foundation --dry-run      # exactly what would change (settings, branches, labels, rulesets, …)
corral product check --repo foundation          # corral.product.json: valid, no secret, no e-mail
corral workflows sync --repo foundation --dry-run   # templates vs the repository's pipeline (never overwrites without --force)
corral rulesets list --repo foundation          # branch + tag protection
corral dependabot state --repo foundation       # dependabot.yml present, security fixes on
corral security status --repo foundation        # Dependabot, secret scanning, push protection, CodeQL
corral security alerts --repo foundation
corral sbom --repo foundation                   # CycloneDX from package-lock.json -> <workspace>/sbom/
corral licenses --repo foundation               # dependency licences vs the deny / review policy
corral vault check                               # secrets hygiene (foundation needs none: no .env in the repo)
corral report --repo foundation --out REPORT.md # full read-only overview
corral audit pack --repo foundation             # audit evidence pack
```

Apply (writes to the forge — read the dry run first): `corral conform --repo foundation`,
`corral doctor --repo foundation --fix`, `corral rulesets apply --repo foundation`, `corral dependabot on --repo foundation`,
`corral product generate --repo foundation` (hand-written fields of `corral.product.json` are preserved).

Files `ENVIRONMENT.md` and `corral.product.json` are generated by Corral and are in `.prettierignore`.

## 10. Troubleshooting

| Symptom                                                                         | Cause / fix                                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `design:gen:check` fails in CI                                                  | A generated file drifted from the registries: `npm run design:gen` and commit.                                                                                                                                                                                                                                             |
| `alignment.test.ts` fails on `COMPONENTS.md`                                    | `npm run components:doc` and commit.                                                                                                                                                                                                                                                                                       |
| `alignment.test.ts`: unmapped directory                                         | A new gluestack catalogue directory: map it in `CATALOGUE_MAP` and add the contract component.                                                                                                                                                                                                                             |
| `boundary` fails                                                                | The message names the file and the rule (layer, optional peer, forbidden folder).                                                                                                                                                                                                                                          |
| `resolveTheme` throws "missing role"                                            | Development only: your theme lacks one of the 27 required roles (add it in the GUI or in `themes.xml`, then `npm run design:gen`). In production the starter's colour is used and nothing crashes.                                                                                                                         |
| Tamagui refuses a token name                                                    | `true`, `none`… are reserved: the adapter renames `none` to `zero` (`TAMAGUI_RENAMES`).                                                                                                                                                                                                                                    |
| `ENEEDAUTH` on delivery                                                         | No npm trusted publisher declared: `npm trust github flipova/foundation --file release.yml --allow-publish`.                                                                                                                                                                                                               |
| `format:check` fails on `ENVIRONMENT.md` / `corral.product.json`                | They are generated by Corral and listed in `.prettierignore`.                                                                                                                                                                                                                                                              |
| `deps:check`, `web:check`, `publint`, `attw`, `size:check` or `api:check` fails | They run at the end of `npm run build` (`build:only` skips them); each message names the file and the rule. `size:check` is a budget: explain the growth or raise it on purpose, in the same commit. `api:check` is the public API snapshot: a removed name is a breaking change, an added one needs `npm run api:update`. |
| `knip` fails                                                                    | An unused file, export or dependency: delete it, or (if it is meant) say why in the `knip` key of `package.json`.                                                                                                                                                                                                          |
| `lint` fails on the number of warnings                                          | `--max-warnings` is a ceiling that only goes down: fix some, then lower the number.                                                                                                                                                                                                                                        |
| Coverage under the threshold                                                    | `vitest.config.ts` has the floor for the contract, flipova and ui; raise it when coverage rises.                                                                                                                                                                                                                           |
| "Invalid hook call" in an app                                                   | Two copies of `react`: `npm ls react` must show one. foundation never installs React or a native module itself.                                                                                                                                                                                                            |
| "findNodeHandle is not supported on web"                                        | react-native-web 0.21 and a bundler that does not resolve `.web.js` before `.js`: add the extensions.                                                                                                                                                                                                                      |
| `showroom:gen:check` fails                                                      | A component was added to the contract: `npm run showroom:gen`, then give it a family and an example.                                                                                                                                                                                                                       |

## 11. Public documentation

The public documentation (French source, in `documentation/v1.1/`) is written from the public templates of
`flipova.assets` (27 overview, 28 getting started, 29 how-to guides, 30 concepts, 31 reference, 32 troubleshooting and
FAQ, 33 contributing, 34 release notes) with `corral docs`, and published as a Docusaurus site (`website/`).

```bash
corral docs create foundation --version v1.1 --template 28 --ref FLP-GST-001 --title "…" --owner Flipova   # a new document
corral docs fields foundation --version v1.1                  # fill-in zones still open
corral docs test foundation --version v1.1                    # markers valid
corral docs docusaurus --repo foundation --version v1.1 --site-url https://flipova.github.io --base-url /foundation/
corral docs docusaurus --repo foundation --version v1.1 --check   # the site is up to date with the documents
corral docs translate --repo foundation --lang en --env dev   # English version (DeepL key from the vault)
cd website && npm install && npm run build                    # local build
```

A document that still contains a `[?…]` zone is not published. `website/postcss.config.js` is empty on purpose: it keeps
Docusaurus from loading the library's own PostCSS (tailwind) configuration from the parent folder. Publication is the `docs` step of `ci/ci.yml` (sub-workflow `ci/lib/docs-site`):
the site is built on every pull request and published by `release.yml` after a stable delivery (Settings → Pages → Source: GitHub Actions, once).

**Docs ↔ code guard.** `npm run docs:check` (part of `npm test`) reads `README.md`, `DOCS.md` and `documentation/` and
fails when they disagree with the code: an attribute that `<FlipovaProvider>` does not have, a `flipova-design` command
or `npm run` script that does not exist, a `@flipova/foundation/…` path that `exports` does not declare, a name the root
does not export, a wrong component or role count, a broken relative link, or a `[?…]` zone left in `documentation/`.
The reference document must also list every provider prop, CLI command and package export. `npm run docs:test` tests
the guard itself.
