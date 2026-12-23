[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2Fdesign%2FREADME.md)

# design/

The XML documents a theme is built from: edit them (by hand, or in the editor: `npx flipova-design`), run `gen`, and the
components follow. `npx flipova-design adopt` copies them into an app, which then owns its design system.

The toolchain that reads them is in `cli/`, not here: this directory holds data only.

<!-- layout:start -->

The XML design documents the theme is built from: what `adopt` copies into an app.

| Entry                 | What it is                                                            |
| --------------------- | --------------------------------------------------------------------- |
| `manifest.xml`        | where the registries are, where the outputs go, the determinism rules |
| `tokens.xml`          | the raw values: colours, spacing, radii, type, shadows, motion        |
| `themes.xml`          | the themes and the token each colour role uses                        |
| `schema.xsd`          | the schema the three files must satisfy                               |
| `canonical.index.txt` | the sorted index of the registries (`verify` detects drift with it)   |

<!-- layout:end -->
