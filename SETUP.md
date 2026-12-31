[![Translate](https://img.shields.io/badge/translate-this_page-555?style=flat-square&logo=googletranslate&logoColor=white)](https://translate.google.com/translate?sl=auto&u=https%3A%2F%2Fgithub.com%2Fflipova%2Ffoundation%2Fblob%2Fmain%2FSETUP.md)

# Settings to make by hand

What the code and the pipelines do not do by themselves, in order. Once per environment, unless stated otherwise. The
values live in the Corral vault, never in the repository: the full list is in [ENVIRONMENT.md](ENVIRONMENT.md).

## 1. Publishing the library

| Setting | Where | Without it |
| --- | --- | --- |
| Publication on npm | npmjs.com, the package, Settings, *Trusted publisher*: this repository and `release.yml` | the npm delivery is refused |
| GitHub Packages | nothing: the pipeline publishes with its own token | — |

## 2. Check

A release, then `npm view @flipova/foundation version`.
