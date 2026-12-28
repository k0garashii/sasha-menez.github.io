---
cle: "enigma-engine-equipe"
titre: "Équipe & Bilan"
titreOnglet: "Équipe & Bilan | EnigmaEngine"
description: "Organisation de l'équipe EnigmaEngine, répartition du travail, état du moteur et prochaines étapes."
ordre: 8
part: "Travail d'équipe"
surtitre: "Projet de cours"
chapo: "EnigmaEngine a été construit à trois, du 10 mars au 20 mai 2026. Cette page sépare clairement ce que j'ai construit de ce que l'équipe a construit ensemble, puis fait le point sur ce qui est solide, ce qui est jeune et ce qui vient ensuite."
---

<p class="surtitre">Organisation</p>

## L'équipe et sa façon de travailler

### Eliott Blesz

Graphisme : RHI, shaders, rendu, éditeur, loaders

### Ugo Szemberg

Architecture, réflexion, sérialisation, multithreading, debug, build

### Sasha Menez

Physique, scripting, audio, outils

### Git et branches

Une organisation GitHub commune, une branche par grand chantier (renderer, editor, IA) fusionnées dans dev puis dans main.

### Build reproductible

CMake avec presets et FetchContent : les 12 dépendances (Jolt, ImGui, RTTR, Assimp, miniaudio, ENet...) sont téléchargées et compilées automatiquement, sans installation manuelle.

<p class="surtitre">Qui a fait quoi</p>

## Mes contributions et le travail commun

<p class="part">Travail personnel</p>

- [Physique](/fr/projets/enigma-engine/physique/) : intégration de Jolt, Physicalbody, colliders, collisions vers les scripts, VehicleController
- [Scripting & hot reload](/fr/projets/enigma-engine/scripting/) : réflexion générée, compilation et rechargement de DLL
- [Audio](/fr/projets/enigma-engine/audio/) : système miniaudio et son moteur par couches de régime
- [Outils](/fr/projets/enigma-engine/editeur-outils/) (après le projet) : UUID, undo / redo, duplication
- [IA](/fr/projets/enigma-engine/ia/) (après le projet) : console IA locale

<p class="part">Travail d'équipe</p>

- **Eliott Blesz** : [rendu](/fr/projets/enigma-engine/rendu/) (RHI OpenGL, shaders, pipeline), [éditeur](/fr/projets/enigma-engine/editeur-outils/), loaders de ressources
- **Ugo Szemberg** : architecture du projet, [réflexion & sérialisation](/fr/projets/enigma-engine/serialisation/), multithreading, debug, build CMake
- **En commun** : maths, entrées, réseau ENet, démo de course (voitures, circuit, menus, caméras)

<p class="surtitre">Bilan honnête</p>

## Où en est le moteur

Le projet est toujours en cours, avec Eliott Blesz.

### Solide

Rendu différé PBR, physique Jolt et véhicule, hot reload, éditeur, sérialisation et mode play : tout cela sert déjà la démo jouable.

### Encore jeune

Le RHI n'a qu'un backend (le passage à Vulkan est en cours), le réseau synchronise positions et rotations sans prédiction, et l'architecture reste une hiérarchie de composants plutôt qu'un vrai ECS.

### Ensuite

Actions de l'IA, layers de collision configurables, requêtes physiques pour les scripts, bus audio et une base Vulkan pour le rendu.

> Ce que je retiens : un moteur se juge à ce qu'il permet de produire. Chaque brique que j'ai prise en charge a été pensée pour servir la démo de course, et c'est cette contrainte qui a donné la forme du code.
