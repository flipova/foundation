# scripts/

Scripts, by what they do. Each one runs alone with `node scripts/<group>/<file>.js`; `package.json` gives them an
`npm run` name. A guard exits 1 and says what to change; nothing here is imported by the library.

<!-- layout:start -->

Scripts, grouped by what they do, each runnable on its own.

| Entry      | What it is                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------- |
| `guards`   | checks that fail CI: boundary, deps, web, size, api, consumer, layout, docs (and their tests) |
| `generate` | generators of committed files (the showroom catalogue)                                        |
| `ci`       | everything CI runs, in one list (ci-verify.js)                                                |

<!-- layout:end -->
