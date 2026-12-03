<!-- corral:section:start id="cover" type="cover" locked="true" order="0" after="" -->
**RÉFÉRENCE**

**Commandes, options et configuration**

Référence complète · CLI · API · Configuration

**Informations**

|                        |                                     |
|------------------------|-------------------------------------|
| **Titre du document**  | <!--auto:doc.title-->Référence<!--/auto--> |
| **Version**            | <!--auto:doc.version-->1.2<!--/auto--> |
| **Date de mise à jour** | <!--auto:doc.date-->03/12/2026<!--/auto--> |

<!-- corral:section:end id="cover" -->

<!-- corral:section:start id="sec-1" type="section" title="Utilisation générale" level="1" order="1" after="cover" -->
# 1. Utilisation générale

```
npx flipova-design <commande> [options]
```

Les arguments entre crochets sont facultatifs. `npx flipova-design` sans commande ouvre l'éditeur graphique (la seule commande à retenir) ; sans terminal (script, intégration continue), il affiche l'aide et s'arrête avec le code 2. Une commande inconnue liste les commandes disponibles.
<!-- corral:section:end id="sec-1" -->

<!-- corral:section:start id="sec-2" type="section" title="Commandes" level="1" order="2" after="sec-1" -->
# 2. Commandes

| **Commande** | **Rôle** | **Exemple** |
|--------------|----------|-------------|
| `init` (alias `inject`) | Injecte le câblage de l'application, sans jamais écraser (`--force` pour écraser). | `npx flipova-design init` |
| `adopt` | Copie les registres dans l'application, qui devient propriétaire de son design. | `npx flipova-design adopt` |
| `gui` | Éditeur web local : documents XML, thèmes, aperçu, état du projet et toutes les commandes ci-dessous. C'est ce que fait `npx flipova-design` seul. | `npx flipova-design gui --port 4000` |
| `gen` | Compile les registres vers `theme/` ; `--check` échoue en cas de dérive ; `--list` liste les fichiers. | `npx flipova-design gen --check` |
| `check` | Règles de déterminisme et validation XSD ; `--list-rules` liste les règles. | `npx flipova-design check` |
| `verify` | Vérifie que l'index canonique validé correspond aux registres. | `npx flipova-design verify` |
| `canonical` | Calcule l'index canonique. | `npx flipova-design canonical` |
| `lint` | Valide chaque fichier de registre avec le XSD. | `npx flipova-design lint` |
| `pipeline` | Enchaîne gen, check, verify et lint. | `npx flipova-design pipeline` |
| `where` | Affiche les chemins résolus (diagnostic). | `npx flipova-design where` |
| `doctor` | Contrôle l'installation : une seule copie de React et de chaque module natif, versions, dépendances homologues. | `npx flipova-design doctor` |
| `help` | Affiche les commandes et leurs options. | `npx flipova-design help` |
<!-- corral:section:end id="sec-2" -->

<!-- corral:section:start id="sec-3" type="section" title="Options" level="1" order="3" after="sec-2" -->
# 3. Options

| **Option** | **Type / valeurs** | **Défaut** | **Description** |
|------------|--------------------|------------|-----------------|
| `--port` | entier (`gui`) | choisi automatiquement | Port de l'éditeur local. |
| `--no-open` | drapeau (`gui`) | désactivé | N'ouvre pas le navigateur. |
| `--check` | drapeau (`gen`) | désactivé | Échoue si les fichiers générés ont dérivé. |
| `--list` | drapeau (`gen`) | désactivé | Liste les fichiers produits. |
| `--list-rules` | drapeau (`check`) | désactivé | Liste les règles de contrôle. |
| `--force` | drapeau (`init`, `adopt`) | désactivé | Écrase les fichiers injectés (`init`) ou le dossier `design/` existant (`adopt`). |
| `--sync-version` | drapeau (`check`) | désactivé | Propage la version du manifeste dans chaque fichier de registre. |
| `--verbose` | drapeau (`check`, `lint`) | désactivé | Détaille chaque règle ou chaque fichier contrôlé. |
<!-- corral:section:end id="sec-3" -->

<!-- corral:section:start id="sec-4" type="section" title="Configuration" level="1" order="4" after="sec-3" -->
# 4. Configuration

**Sous-chemins du package**

| **Sous-chemin** | **Contenu** | **Obligatoire** |
|-----------------|-------------|-----------------|
| `@flipova/foundation` | Composants unifiés, `FlipovaProvider`, hooks | Oui |
| `@flipova/foundation/ui` | Composants unifiés, `createUi`, `coverageOf`, `componentsOf` | Non |
| `@flipova/foundation/contract` | Types et recettes | Non |
| `@flipova/foundation/providers` | Cœur des fournisseurs | Non |
| `@flipova/foundation/providers/flipova` | Fournisseur flipova (57 composants) | Non |
| `@flipova/foundation/providers/gluestack` | Adaptateur gluestack | Non |
| `@flipova/foundation/web` | Version compilée pour le web (index, composants, FlipovaProvider, hooks) : `react-native` devient `react-native-web` | Non |
| `@flipova/foundation/web/ui` | Version compilée pour le web (composants unifiés) : `react-native` devient `react-native-web` | Non |
| `@flipova/foundation/web/contract` | Version compilée pour le web (types et recettes) : `react-native` devient `react-native-web` | Non |
| `@flipova/foundation/web/providers` | Version compilée pour le web (cœur des fournisseurs) : `react-native` devient `react-native-web` | Non |
| `@flipova/foundation/web/providers/flipova` | Version compilée pour le web (fournisseur flipova) : `react-native` devient `react-native-web` | Non |
| `@flipova/foundation/providers/gluestack/ui` | Catalogue gluestack complet | Non |
| `@flipova/foundation/providers/paper` | Adaptateur react-native-paper | Non |
| `@flipova/foundation/providers/tamagui` | Adaptateur tamagui | Non |
| `@flipova/foundation/providers/reusables` | Adaptateur reusables | Non |
| `@flipova/foundation/tokens` | Jetons de design | Non |

**Propriétés de `FlipovaProvider`**

| **Propriété** | **Rôle** | **Défaut** | **Obligatoire** |
|---------------|----------|------------|-----------------|
| `adapter` | Fournisseur de composants à utiliser (gluestack, reusables, paper, tamagui). Sans adaptateur, les composants flipova sont servis. | composants flipova | Non |
| `mode` | `light`, `dark` ou `system`. | `light` | Non |
| `variant` | Variante de thème. | thème par défaut | Non |
| `theme` | Thème généré (`designTheme`). | thème neutre du package | Non |
| `onComponentError` | Appelée avec le nom du composant, le fournisseur et l'erreur quand un composant de la bibliothèque plante : le composant flipova est alors affiché à sa place. | — | Non |
| `warnOnFallback` | Journalise une fois, en développement, les composants que flipova sert à la place de la bibliothèque. | `false` | Non |

Hooks : `useResolvedTheme`, `useAdapter`, `useProviderName`, `useComponents`.

**Dépendances homologues obligatoires** : `react` (19.x) et `react-native` (0.78+). Elles ne sont jamais des dépendances du package : deux copies de React provoquent l'erreur « Invalid hook call », deux copies d'un module natif un plantage.

**Compilation web.** `/web/*` est le même code que la racine, `/ui`, `/contract`, `/providers` et `/providers/flipova`, compilé avec `react-native-web` : une application Vite, webpack ou Next.js (rendu serveur compris) l'importe sans alias, sans plugin Babel et sans réglage de résolution. Elle demande `react`, `react-dom` et `react-native-web` (≥ 0.21). Il faut choisir une famille et s'y tenir : le contrat et les adaptateurs de `/web/*` ne sont pas ceux de `/ui`, donc on ne mélange pas `@flipova/foundation/web/ui` avec `@flipova/foundation/providers`. Les fournisseurs gluestack, paper, tamagui et reusables n'ont pas de version compilée : ils sont habillés par la chaîne de build de l'application. `npm run web:check` vérifie le dossier `dist/web`.

**Dépendances homologues facultatives** : `react-native-paper`, `@tamagui/core`, `@rn-primitives/switch`, `nativewind`, `expo`, `expo-glass-effect`, `react-native-web`, et, pour le fournisseur gluestack, `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-svg`, `@react-native-community/datetimepicker`. La racine, `/ui`, `/providers` et `/providers/flipova` n'importent que `react` et `react-native` ; `npm run deps:check` le vérifie sur le package construit.
<!-- corral:section:end id="sec-4" -->

<!-- corral:section:start id="sec-5" type="section" title="Codes de sortie et erreurs" level="1" order="5" after="sec-4" -->
# 5. Codes de sortie et erreurs

| **Code / message** | **Signification** | **Que faire** |
|--------------------|-------------------|---------------|
| 0 | Succès. | — |
| non nul | Commande échouée, contrôle en échec ou commande inconnue. | Lire le message : il nomme le fichier ou la règle en cause. |
| `missing role` | Un thème n'a pas l'un des 27 rôles de couleur obligatoires. | Ajouter le rôle dans l'onglet Thèmes de l'interface ou dans `themes.xml`. |
<!-- corral:section:end id="sec-5" -->

<!-- corral:section:start id="sec-6" type="section" title="Exemples" level="1" order="6" after="sec-5" -->
# 6. Exemples

Compiler puis vérifier que rien n'a dérivé :

```bash
npx flipova-design gen
npx flipova-design gen --check
```

Contrôler tout l'outillage d'un coup :

```bash
npx flipova-design pipeline
```

Éditer le thème sans ouvrir de navigateur automatiquement :

```bash
npx flipova-design gui --port 4000 --no-open
```
<!-- corral:section:end id="sec-6" -->
