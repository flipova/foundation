# src/

The library, and nothing else. Everything here is compiled by `tsup` into `dist/` and its sources are published.

Dependency direction, enforced by `npm run boundary`: `theme` ← `contract` ← `providers` (core, then one folder per
library) ← `ui`. A provider never imports another provider, and the flipova provider imports only `react` and
`react-native`.

Adding a component: types and recipe in `contract/`, implementation in `providers/flipova/components/`, one line in
`ui/index.ts`, then `npm run components:doc`.

<!-- layout:start -->

PUBLISHED. The library: the contract, the providers, the unified components, the generated theme.

| Entry                 | What it is                                                                              |
| --------------------- | --------------------------------------------------------------------------------------- |
| `index.ts`            | the package entry point (the unified layer)                                             |
| `contract`            | types and recipes: what a component looks like, as pure functions of the theme          |
| `providers`           | the provider and one folder per library (flipova, gluestack, reusables, paper, tamagui) |
| `ui`                  | the unified components: one name, whichever library is chosen                           |
| `theme`               | design-theme.ts, generated from the registries by `gen`                                 |
| `alignment.test.ts`   | every component of the contract exists in every provider (writes COMPONENTS.md)         |
| `nativewind-env.d.ts` | the NativeWind types the gluestack sources need                                         |

<!-- layout:end -->
