<!-- corral:section:start id="cover" type="cover" locked="true" order="0" after="" -->
**NOTES DE VERSION**

**Ce qui change**

Nouveautés · Corrections · Migration

**Informations**

|                        |                                     |
|------------------------|-------------------------------------|
| **Titre du document**  | <!--auto:doc.title-->Notes de version<!--/auto--> |
| **Version**            | <!--auto:doc.version-->1.2<!--/auto--> |
| **Date de mise à jour** | <!--auto:doc.date-->03/12/2026<!--/auto--> |

<!-- corral:section:end id="cover" -->

<!-- corral:section:start id="sec-1" type="section" title="Résumé" level="1" order="1" after="cover" -->
# 1. Résumé

Version : <!--auto:product.version-->3.2.0<!--/auto-->

La série 3 (3.0, 3.1 puis 3.2, version actuelle) apporte une nouvelle architecture : un contrat unique de 57 composants, cinq fournisseurs et des thèmes qui appartiennent à l'application. Elle comporte des changements incompatibles avec la série 2.x, détaillés à la section 4. La version 3.2.0 ajoute l'éditeur à commande unique (`npx flipova-design`), la compilation web, l'optimisation du package et la réorganisation du dépôt.
<!-- corral:section:end id="sec-1" -->

<!-- corral:section:start id="sec-2" type="section" title="Nouveautés" level="1" order="2" after="sec-1" -->
# 2. Nouveautés

- Contrat de 57 composants (`@flipova/foundation/contract`) : propriétés et recettes.
- Composants unifiés (racine et `/ui`) : ils rendent le composant du fournisseur choisi dans `FlipovaProvider`, avec repli sur flipova.
- Cinq fournisseurs : flipova (57), gluestack, reusables, paper, tamagui, chacun dépendance facultative chargée depuis son sous-chemin.
- `providers/rn-base` : les 14 composants qui sont React Native lui-même, servis par tous les adaptateurs.
- `COMPONENTS.md` : tableau de couverture généré et contrôlé par un test.
- `flipova-design gui` : éditeur local des registres XML.
- `flipova-design adopt` : copie des registres dans l'application.
- `npm run boundary` : contrôle des couches et des dépendances facultatives.
- Compilation web : `@flipova/foundation/web` et ses sous-chemins (`/web/ui`, `/web/contract`, `/web/providers`, `/web/providers/flipova`) sont le même code compilé avec `react-native-web`, sans alias à configurer.
- Alertes et notifications (`Alert`, `Toast`) redessinées : une carte pleine aux couleurs du thème, sans bordure ni fond transparent, et un badge rond coloré porteur d'une marque (`i`, `✓`, `!`, `✕`).
- Showroom : une zone de rendu redimensionnable et plein écran, dans laquelle tout ce que le composant dessine reste contenu.
- Optimisation : un `Button` importé pèse environ 4 ko gzip (13 ko avant), `adapter` devient facultatif, un composant de bibliothèque qui plante est remplacé par celui de flipova (`onComponentError`), une erreur de thème ne fait plus tomber l'application en production, et `npx flipova-design doctor` contrôle l'installation.
- `npm run layout:check` : la racine du dépôt est fermée, chaque entrée y est justifiée.
- Une seule commande à retenir : `npx flipova-design`, sans argument, ouvre l'éditeur. Il couvre les documents XML (manifeste, jetons, thèmes, en pages ou en texte), l'état de santé du projet avec le bouton qui corrige chaque problème, et toutes les commandes de l'outil avec leurs options. Sans terminal (script, intégration continue), la commande affiche l'aide et s'arrête avec le code 2. Nouvelle commande `flipova-design help`.
- Dépôt réorganisé : `components/` devient `src/`, l'outillage passe de `design/tools/` à `cli/` (une commande par fichier, la logique dans `core/`, l'éditeur dans `gui/`), `design/` ne contient plus que les documents XML, les scripts sont rangés en `guards/`, `generate/` et `ci/`. La carte du dépôt est générée et contrôlée, et chaque dossier fermé a son `README.md`.
- L'éditeur : page Projet, pages Couleurs, Échelles et Thèmes, page Documents (édition du XML en texte, refus d'un XML mal formé avec sa ligne), page Commandes. Un fichier modifié sur le disque pendant que l'éditeur est ouvert est relu tout seul s'il n'y a rien d'enregistré en attente, et signalé sinon. La politique de sécurité de la page n'autorise plus de script en ligne.
<!-- corral:section:end id="sec-2" -->

<!-- corral:section:start id="sec-3" type="section" title="Corrections" level="1" order="3" after="sec-2" -->
# 3. Corrections

- Le fournisseur reçoit désormais le thème par la propriété `theme` ; la documentation indiquait à tort `registry`.
- Les dépendances `react-native` (obligatoire) et `nativewind` (facultative) sont déclarées correctement comme dépendances homologues.
- Le Tabs gluestack appelait des hooks de façon conditionnelle (règle des hooks) : tous les hooks s'exécutent maintenant à chaque rendu.
- Le fournisseur gluestack pour le web (`index.web.tsx`) n'exportait pas `createGluestackUIProvider` ni les contextes de thème que l'adaptateur importe, et `classList.remove` recevait une chaîne vide, ce que les navigateurs refusent : les deux sont corrigés, et un test compare les exports des deux variantes.
- Les dépendances que le package n'importe pas (`@dnd-kit/*`, `@radix-ui/*`, `motion`, `lottie-react`, `qrcode`, `zustand`, `immer`, `lucide-react`, `react-aria`…) sont retirées : elles alourdissaient chaque application sans servir.
- Les failles connues des dépendances (npm audit) sont corrigées, pour le package comme pour le site de documentation.
<!-- corral:section:end id="sec-3" -->

<!-- corral:section:start id="sec-4" type="section" title="Changements incompatibles et migration" level="1" order="4" after="sec-3" -->
# 4. Changements incompatibles et migration

| **Changement** | **Qui est concerné** | **Comment migrer** |
|----------------|----------------------|--------------------|
| Les thèmes ne sont plus livrés ; seul un point de départ neutre l'est. | Tous les utilisateurs de la série 2.x. | `npx flipova-design adopt` puis `npx flipova-design gen`. |
| Le catalogue gluestack est déplacé vers `providers/gluestack/ui`. | Imports directs de composants gluestack. | Utiliser les composants unifiés ou le sous-chemin `@flipova/foundation/providers/gluestack/ui`. |
| `components/ui` devient la couche unifiée. | Imports internes de l'ancien dossier. | Importer depuis la racine ou depuis `/ui`. |
| Les sources sont dans `src/` (et non `components/`), la CLI dans `cli/` (et non `design/tools/`). | Les outils qui lisaient ces chemins du dépôt ; les imports `@flipova/foundation/...` ne changent pas. | Adapter les chemins ; la commande `flipova-design` est inchangée. |
| Les outils Python et `design/documentation.xml` sont supprimés. | Scripts qui les appelaient. | Utiliser la CLI Node `flipova-design`. |
| `react` devient `>=19.0.0 <20` et `react-native` `>=0.78.0` (c'était `>=18` et `>=0.72`, jamais testés ensemble). | Applications en React 18 ou en React Native avant 0.78. | Passer à React 19 et React Native 0.78+, ou rester sur la série précédente. |
| `react-native-reanimated`, `react-native-gesture-handler`, `react-native-safe-area-context`, `react-native-svg`, `@react-native-community/datetimepicker` et `react-native-web` passent de dépendances à dépendances homologues facultatives. | Applications qui utilisaient le fournisseur gluestack sans les installer elles-mêmes. | Les installer dans l'application (`npx expo install …` ou `npm install …`) : une seule copie, la leur. |
| `accent` d'un toast sans variante : la couleur de la marque (c'était celle de la bordure) ; `FeedbackRecipe` gagne `icon`, `glyph` et `content`. | Code qui lit les recettes `alertRecipe` et `toastRecipe`. | Lire `container`, `icon` et `glyph` ; la bordure et la barre latérale n'existent plus. |
<!-- corral:section:end id="sec-4" -->

<!-- corral:section:start id="sec-5" type="section" title="Dépréciations" level="1" order="5" after="sec-4" -->
# 5. Dépréciations

| **Élément déprécié** | **Remplacé par** | **Retrait prévu** |
|----------------------|------------------|-------------------|
| Aucun | — | — |
<!-- corral:section:end id="sec-5" -->

<!-- corral:section:start id="sec-6" type="section" title="Compatibilité" level="1" order="6" after="sec-5" -->
# 6. Compatibilité

Node.js 20 ou supérieur pour l'outillage ; React 19 (19.0 à 19.x) et React Native 0.78+ (testé avec 0.88) ; react-native-web 0.21+ sur le web. Les bibliothèques de fournisseurs sont facultatives. Un mélange de versions hors de cette plage n'est pas testé.
<!-- corral:section:end id="sec-6" -->

<!-- corral:section:start id="sec-7" type="section" title="Mettre à jour" level="1" order="7" after="sec-6" -->
# 7. Mettre à jour

```bash
npm install @flipova/foundation@latest
npx flipova-design adopt
npx flipova-design gen
```

Points d'attention : enveloppez l'application dans `<FlipovaProvider adapter={…} theme={designTheme}>` (`adopt` écrit `theme/provider.tsx`), remplacez les imports gluestack par les composants unifiés, et installez la dépendance facultative du fournisseur choisi.
<!-- corral:section:end id="sec-7" -->
