[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2Fbuild%2FREADME.md)

# build/

How the sources compile, in one place. `web.ts` is the single source of the web compilation rules (`react-native` to
`react-native-web`, `.web.*` extensions first, JSX in libraries): vitest, the showroom and `tsup` all import it, so a rule is
never fixed in one of them only.

<!-- layout:start -->

How it compiles: the web rules (web.ts), the native stand-ins (stubs/) and the test setup.

| Entry             | What it is                                                                            |
| ----------------- | ------------------------------------------------------------------------------------- |
| `web.ts`          | the single source of the web compilation rules, read by vitest, the showroom and tsup |
| `stubs`           | stand-ins of native modules, each with its reason in its header                       |
| `vitest.setup.ts` | the test setup                                                                        |

<!-- layout:end -->
