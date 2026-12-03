---
id: "FLP-FAQ-001"
title: "Dépannage et FAQ"
sidebar_label: "Dépannage et FAQ"
---

<!-- Généré par « corral docs docusaurus » depuis documentation/v1.2/FLP-FAQ-001_32_Depannage_et_FAQ_v1.2.md — ne pas modifier ici, modifier le document source. -->

**Informations**

|                        |                                     |
|------------------------|-------------------------------------|
| **Titre du document**  | Dépannage et FAQ |
| **Version**            | 1.2 |
| **Date de mise à jour** | 03/12/2026 |

## 1. Avant de demander de l'aide

- Vérifier la version installée : `npm ls @flipova/foundation`.
- Voir les chemins résolus par l'outil : `npx flipova-design where`.
- Un doute sur l'installation (« Invalid hook call », version de React ou de React Native, dépendance manquante) : `npx flipova-design doctor` le trouve et dit quoi faire.
- Chercher dans les problèmes déjà signalés : https://github.com/flipova/foundation/issues

## 2. Problèmes courants

| **Symptôme** | **Cause probable** | **Solution** |
|--------------|--------------------|--------------|
| `npx flipova-design` affiche l'aide au lieu d'ouvrir l'éditeur | Il n'y a pas de terminal (script, intégration continue, redirection). | Lancer la commande dans un terminal, ou utiliser une commande précise (`npx flipova-design pipeline`). |
| L'éditeur ne s'ouvre pas dans le navigateur | Aucun navigateur n'est disponible (machine distante). | Lire l'adresse affichée dans le terminal, ou lancer `npx flipova-design --no-open --port 4000` et rediriger le port. |
| L'éditeur dit « Changed on disk » | Un fichier a changé pendant que vous aviez des modifications en attente. | Cliquer sur Relire pour repartir du disque, ou enregistrer d'abord. |
| `gen --check` échoue | Un fichier généré ne correspond plus aux registres. | Lancer `npx flipova-design gen` et valider les fichiers produits. |
| « missing role » au démarrage | Votre thème n'a pas l'un des 27 rôles de couleur obligatoires. | Ajouter le rôle dans la page Thèmes de l'interface graphique ou dans `themes.xml`. |
| Tamagui refuse un nom de jeton | `true` ou `none` sont réservés. | L'adaptateur renomme `none` en `zero` ; utilisez ce nom côté tamagui. |
| Un composant ne ressemble pas à la bibliothèque choisie | Cette bibliothèque ne le fournit pas, il est servi par flipova. | Consulter la couverture avec `coverageOf(adaptateur)` ou `COMPONENTS.md`. |
| Module introuvable (`react-native-paper`…) | La dépendance facultative du fournisseur n'est pas installée. | L'installer avec npm. |

## 3. Questions fréquentes

**Faut-il installer toutes les bibliothèques ?**

Non. Seul flipova est inclus ; chaque autre bibliothèque est une dépendance facultative, requise uniquement si vous choisissez son fournisseur.

**Puis-je changer de fournisseur plus tard ?**

Oui. Les propriétés des composants sont identiques ; il suffit de changer l'adaptateur passé à `FlipovaProvider`.

**Où est mon thème ?**

Dans le dossier `design/` de votre application (quatre fichiers XML). Le package ne fournit qu'un point de départ neutre.

**Le package fonctionne-t-il sur le web ?**

Le fournisseur flipova cible React Native et fonctionne sur le web avec react-native-web 0.21+. Le showroom (`npm run showroom:dev`) rend les 57 composants avec les cinq fournisseurs dans un navigateur. Le rendu sur appareil n'est pas vérifié par les tests.

**J'ai l'erreur « Invalid hook call » ou deux copies de React.**

L'application a plus d'une copie de `react` (souvent par un lien local ou un monorepo). `npm ls react` doit n'en montrer qu'une. Le package ne dépend ni de `react` ni de `react-native` : ce sont des dépendances homologues, c'est à votre application de n'en garder qu'une.

**Sur le web : « findNodeHandle is not supported on web ».**

react-native-web 0.21 refuse `findNodeHandle`. Les bibliothèques fournissent une variante `.web` qui n'en a pas besoin : votre bundler web doit résoudre les extensions `.web.js` avant `.js` (c'est le cas de Metro avec le web, de webpack avec `resolve.extensions` et de Vite si vous les ajoutez).

## 4. Obtenir de l'aide

Ouvrez un ticket en joignant : la version du package, votre système, la commande exécutée et sa sortie complète.

Signaler un problème : https://github.com/flipova/foundation/issues
