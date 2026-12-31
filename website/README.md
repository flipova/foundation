# Documentation site

[Docusaurus](https://docusaurus.io) site of foundation, published on GitHub Pages: https://flipova.github.io/foundation/

It is **generated** from the public documents of `documentation/`:

```bash
corral docs docusaurus --repo foundation          # generates docs/, sidebars.ts, the guidelines and the pictures again
corral docs docusaurus --repo foundation --check  # exit 1 if the site is no longer up to date (for the CI)
```

Do not edit `docs/`, `sidebars.ts`, `src/css/brand.css` nor `static/`: they are written again. `docusaurus.config.ts`,
`package.json`, `src/css/custom.css` and the workflow are yours. Local preview: `npm install && npm start`.
