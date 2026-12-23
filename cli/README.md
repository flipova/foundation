[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2Fcli%2FREADME.md)

# cli/

`flipova-design`, the toolchain of the design documents. `npx flipova-design` opens the editor; every other command is the
same thing from a terminal or a script.

- **Add a command**: one file in `commands/` (name, group, summary, options, `run(ctx, args)`), one name in
  `commands/index.js`. The help, the editor's Commands page and the dispatch read that list.
- **Logic goes in `core/`**, not in a command: a command only reads its arguments and calls `core/`.
- **The editor** (`gui/`) is a local server (`server.js`) over a working copy of the XML documents (`workspace.js`);
  it runs commands through `bin.js`, exactly as a terminal would, and may pass only the flags a command declares.
  The UI itself is plain ES modules in `gui/page/`: no build step, no dependency.

<!-- layout:start -->

PUBLISHED. flipova-design: the one command (it opens the editor) and the commands behind it.

| Entry        | What it is                                                                                            |
| ------------ | ----------------------------------------------------------------------------------------------------- |
| `bin.js`     | the entry: picks the command, opens the editor when there is none                                     |
| `context.js` | where the package, the project, the registries and the outputs are                                    |
| `commands`   | one file per command, and index.js: the list the help, the editor and the dispatch share              |
| `core`       | the logic on the registries: XML, XSD, generation, rules, lint, doctor (no I/O choices here)          |
| `gui`        | the editor: server.js (HTTP), workspace.js (the working copy), preview.js, project.js, page/ (the UI) |
| `templates`  | the files `init` and `adopt` write into an app                                                        |
| `test`       | the toolchain tests (not published)                                                                   |

<!-- layout:end -->
