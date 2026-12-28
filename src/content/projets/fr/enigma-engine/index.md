---
cle: "enigma-engine"
titre: "EnigmaEngine"
titreCarte: "Création d'un moteur de jeu"
resume: "Recréer les fonctionnalités d'un moteur de jeu style Unity / Unreal dans le but de créer un jeu de voiture."
titreOnglet: "EnigmaEngine | Sasha Menez"
description: "Présentation d'EnigmaEngine, un moteur 3D en C++ avec éditeur, rendu temps réel, physique véhicule et hot reload."
ordre: 0
debut: "2026-03"
duree: "10 semaines"
equipe: "Groupe de 3"
technos: ["C++20", "OpenGL", "Jolt Physics"]
surtitre: "Moteur 3D · C++20"
chapo: "Un moteur de jeu C++ sur mesure, conçu pour porter un jeu de course jouable, avec son éditeur, son rendu, sa physique, son audio et son scripting."
image: "../../../../assets/projets/enigma-engine/engineLogo.png"
imageAlt: "Logo du projet EnigmaEngine"
imagePage: "../../../../assets/projets/enigma-engine/drive-screen6.png"
imagePageAlt: "Capture du résultat en jeu dans EnigmaEngine"
videoPrevue: true
github: "https://github.com/Enigma-Engine-Team/Enigma-Engine"
---

## Cadre

Projet de cours en équipe de 3, du 10 mars au 20 mai 2026, que je continue de faire évoluer depuis.

## Objectif

Construire un moteur capable de servir de base à un jeu de voiture, puis le prouver avec une démo de course jouable.

## Stack

C++20, CMake, RHI maison sur OpenGL, Jolt Physics, ImGui, RTTR, miniaudio, Assimp, ENet.

<p class="surtitre">État actuel</p>

## Ce que le moteur fait déjà

Le dépôt ne contient pas seulement un moteur : il compile un éditeur, un exécutable de jeu et un SDK de scripting, et il fait tourner un mini jeu de course avec sélection de voiture, menus et caméras.

### Un éditeur complet

Hiérarchie, inspecteur, viewport, content browser, console, éditeur de matériaux, gizmos, undo / redo.

### Une physique de véhicule

Jolt intégré au modèle de scène, colliders composés et un VehicleController réglable depuis l'éditeur.

### Un rendu temps réel

Deferred PBR, IBL, ombres directionnelles en cascades, SSAO, bloom, FXAA et texte 2D / 3D.

### Des scripts rechargés à chaud

Scripts C++ compilés en DLL, réflexion générée automatiquement et rechargement sans quitter l'éditeur.

### Un son de moteur crédible

Audio 3D avec miniaudio et mélange de couches sonores pilotées par le régime moteur.

### Une base réseau

Client / serveur ENet avec paquets sérialisés pour synchroniser position et rotation des joueurs.

<p class="surtitre">Explorer le projet</p>

## Pages du projet

Chaque partie du moteur a sa propre page. La pastille indique s'il s'agit de mon travail ou d'une brique commune.

- **[Physique](/fr/projets/enigma-engine/physique/)**\
  Intégration de Jolt, Physicalbody, collisions et VehicleController.\
  *Travail personnel*
- **[Scripting & Hot Reload](/fr/projets/enigma-engine/scripting/)**\
  Cycle de vie des scripts, réflexion générée, compilation et rechargement de DLL.\
  *Travail personnel*
- **[Audio](/fr/projets/enigma-engine/audio/)**\
  Audio spatialisé, listeners, emitters et son moteur par couches de régime.\
  *Travail personnel*
- **[Rendu](/fr/projets/enigma-engine/rendu/)**\
  RHI maison, deferred PBR, IBL, ombres, SSAO et post-process.\
  *Travail d'équipe*
- **[Réflexion & Sérialisation](/fr/projets/enigma-engine/serialisation/)**\
  RTTR, scènes et prefabs en JSON, sauvegarde avant play et restauration.\
  *Travail d'équipe*
- **[Éditeur & Outils](/fr/projets/enigma-engine/editeur-outils/)**\
  Panneaux ImGui, gizmos, raccourcis, undo / redo et duplication.\
  *Équipe + perso*
- **[IA : chat et actions](/fr/projets/enigma-engine/ia/)**\
  Console IA dans l'éditeur, branchée sur un LLM local via Ollama.\
  *En cours*
- **[Équipe & Bilan](/fr/projets/enigma-engine/equipe-bilan/)**\
  Organisation, répartition du travail, limites actuelles et suite du projet.\
  *Travail d'équipe*
- **[Galerie](/fr/projets/enigma-engine/galerie/)**\
  Captures de l'éditeur, de la démo de course et du rendu.
