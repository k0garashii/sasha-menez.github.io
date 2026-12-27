---
cle: "enigma-engine-outils"
titre: "Éditeur & Outils"
titreOnglet: "Éditeur & Outils | EnigmaEngine"
description: "L'éditeur d'EnigmaEngine : panneaux ImGui, gizmos, raccourcis, undo / redo basé sur des UUID et duplication d'objets."
ordre: 6
part: "Équipe + perso"
surtitre: "ImGui docking"
chapo: "Un moteur ne sert à rien si on ne peut pas construire de scène avec. L'éditeur, construit par Eliott Blesz, est un exécutable à part entière, avec les panneaux qu'on attend d'Unity ou d'Unreal. J'y ai ajouté l'undo / redo, les identifiants uniques et la duplication."
etiquettes: ["ImGui", "ImGuizmo", "Undo / Redo", "UUID"]
---

<p class="surtitre">Travail d'équipe</p>

## Les panneaux de l'éditeur

![L'éditeur d'EnigmaEngine avec la hiérarchie, le viewport, l'inspecteur et le content browser](../../../../assets/projets/enigma-engine/editor-screen1.png)

### Hiérarchie

Arbre de la scène, création, sélection et suppression d'objets.

### Viewport & Game

Vue d'édition avec caméra libre, gizmos et picking, et vue de la caméra de jeu.

### Inspecteur

Composants et propriétés générés depuis la réflexion RTTR, y compris pour les scripts.

### Content browser

Navigation dans les assets : modèles, matériaux, prefabs, scènes, sons.

### Console

Logs du moteur et retours de compilation des scripts.

### Material editor

Édition des matériaux PBR et de leurs textures, sauvegardés en `.mat`.

![Édition d'un matériau dans EnigmaEngine](../../../../assets/projets/enigma-engine/editor-material-screen3.png)

<p class="part">Travail personnel</p>

<p class="surtitre">Ctrl + Z / Ctrl + Y</p>

## Undo / Redo

Chaque modification de la scène enregistre une `Action` qui sait l'annuler : une closure, l'UUID de l'objet concerné et, si besoin, un instantané JSON. Les actions couvrent la création et la suppression d'objets, le parentage, les transforms (position, rotation, échelle) et l'ajout ou la suppression de composants.

L'astuce est dans la symétrie. Pendant un undo, le gestionnaire passe en contexte `REDO` : l'action inverse, en modifiant la scène, enregistre elle-même son propre inverse… dans la pile de redo. Il n'y a donc pas de code « refaire » à écrire pour chaque opération.

```cpp
void Shortcut::Undo()
{
    if (!undoActions.empty())
    {
        context = REDO;              // the inverse action records itself as a redo
        Action action = undoActions.back();
        undoActions.pop_back();
        action.action();
        context = UNDO;
    }
}
```

### Pourquoi des UUID

Annuler une suppression recrée l'objet : son adresse mémoire change. Une action ne garde donc jamais de pointeur, mais l'identifiant 128 bits de l'objet, qui survit aussi à la sauvegarde et au hot reload.

### Instantanés JSON

Une suppression sérialise l'objet et ses enfants avant de les détruire. L'annuler revient à le désérialiser, en réutilisant le sérialiseur de scène.

> **Duplication (Ctrl + D)** : elle réutilise aussi le sérialiseur. L'objet sélectionné est sérialisé avec ses enfants et ses composants, puis désérialisé sous le même parent. Les valeurs des scripts ne sont pas encore copiées.

<p class="surtitre">Prise en main</p>

## Raccourcis

| Action | Entrée |
| --- | --- |
| Caméra libre | Clic gauche maintenu + ZQSD / A E |
| Panoramique | Molette maintenue |
| Gizmo translation / rotation / échelle | W / R / E |
| Sauvegarder / nouvelle scène | Ctrl + S / Ctrl + N |
| Annuler / rétablir | Ctrl + Z / Ctrl + Y |
| Dupliquer | Ctrl + D |

<p class="surtitre">Recul</p>

## Limites et suite

### Scripts dans l'historique

Les modifications de valeurs de scripts ne sont pas encore annulables, car leurs types vivent dans la DLL rechargeable.

### Historique borné

Les piles ne sont pas limitées en taille et une nouvelle action ne vide pas encore la pile de redo. Ce sont les deux prochains correctifs.
