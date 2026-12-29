# Réglages à faire à la main

Ce que le code et les pipelines ne font pas seuls, dans l'ordre. Une fois par environnement, sauf mention contraire. Les
valeurs vivent dans le vault de Corral, jamais dans le dépôt : la liste complète est dans [ENVIRONMENT.md](ENVIRONMENT.md).

## 1. Publier la bibliothèque

| Réglage | Où | Sans lui |
| --- | --- | --- |
| Publication sur npm | npmjs.com, le paquet, Settings, *Trusted publisher* : ce dépôt et `release.yml` | la livraison npm est refusée |
| GitHub Packages | rien : le pipeline publie avec son propre jeton | — |

## 2. Vérifier

Une release, puis `npm view @flipova/foundation version`.
