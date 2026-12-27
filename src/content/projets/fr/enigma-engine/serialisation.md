---
cle: "enigma-engine-serialisation"
titre: "Réflexion & Sérialisation"
titreOnglet: "Réflexion & Sérialisation | EnigmaEngine"
description: "Réflexion RTTR et sérialisation JSON dans EnigmaEngine : scènes, prefabs, matériaux et restauration après le mode play."
ordre: 5
part: "Travail d'équipe"
surtitre: "RTTR + JSON"
chapo: "Conçue par Ugo Szemberg avec l'architecture du projet, c'est la brique invisible qui fait tenir le reste : grâce à la réflexion, un composant déclaré une fois est à la fois affiché dans l'inspecteur, sauvegardé dans la scène et restauré après le mode play."
etiquettes: ["RTTR", "nlohmann/json", "UUID", "Prefabs"]
---

<p class="surtitre">Déclarer une fois</p>

## Une seule déclaration, trois usages

Chaque composant enregistre ses propriétés dans RTTR, accompagnées d'une métadonnée `UIData` qui décrit comment l'éditer (champ glissant, entier, case à cocher, vecteur, couleur, référence d'objet...).

```cpp
rttr::registration::class_<SoundEmitter>("SoundEmitter")
    .constructor<>()(rttr::policy::ctor::as_raw_ptr)
    .property("Volume", &SoundEmitter::GetVolume, &SoundEmitter::SetVolume)
        (rttr::metadata(UI_DATA_METADATA_KEY, UIData(EUIType::DRAG_FLOAT, 0.f, 20.f)));
```

### Inspecteur

L'éditeur parcourt les propriétés et choisit le widget d'après la métadonnée, sans code d'UI propre au composant.

### Sauvegarde

Le sérialiseur parcourt les mêmes propriétés, récursivement, pour écrire et relire le JSON.

### Scripts

Les scripts utilisateur passent par le même chemin, avec une réflexion générée à la compilation.

<p class="surtitre">Fichiers</p>

## Ce qui est sauvegardé

| Fichier | Contenu |
| --- | --- |
| `.scene` | Hiérarchie des objets et leurs composants, skybox, position de la caméra d'édition. |
| `.script` | Scripts attachés et valeurs de leurs propriétés, rangés par UUID d'objet. |
| `.prefab` | Un objet et tous ses enfants, réinstanciable dans n'importe quelle scène. |
| `.mat` | Paramètres et textures d'un matériau, édités dans le material editor. |

Les scripts sont volontairement stockés à part : ils vivent dans une DLL rechargeable, et les séparer de la scène permet de les réattacher après un hot reload sans recharger le reste.

<p class="surtitre">Mode play</p>

## Jouer sans rien casser

Comme dans Unity, tout ce qui change pendant une partie de test (positions, valeurs de scripts, objets détruits) doit disparaître quand on arrête le jeu.

1. **Play**\
   `SaveBeforePlay` écrit la scène dans un fichier temporaire.
2. **Partie**\
   Physique, scripts et audio modifient librement la scène.
3. **Stop**\
   `ResetAfterPlay` vide la scène et la reconstruit depuis le fichier temporaire.
4. **Réattache**\
   Les scripts sont recollés aux objets, puis le fichier temporaire est supprimé.

<p class="surtitre">Recul</p>

## Limites et suite

### Format binaire

Le JSON est lisible et pratique à déboguer, mais lourd pour un build final. Un format binaire pour l'exécutable de jeu accélérerait le chargement.

### Versionnage

Les fichiers ne portent pas de numéro de version : renommer une propriété peut rendre une ancienne scène illisible. Un système de migration serait la prochaine étape.
