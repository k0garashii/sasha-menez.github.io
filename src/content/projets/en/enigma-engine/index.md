---
cle: "enigma-engine"
titre: "EnigmaEngine"
titreCarte: "Game Engine Creation"
resume: "Rebuilding the features of a Unity / Unreal-style game engine in order to make a car game."
titreOnglet: "Project Details | EnigmaEngine"
ordre: 0
debut: "2026-03"
duree: "10 weeks"
equipe: "Team of 3"
technos: ["C++20", "OpenGL", "Jolt Physics"]
surtitre: "3D engine · C++20"
chapo: "A custom C++ game engine built to power a playable racing game, with its own editor, rendering, physics, audio and scripting."
image: "../../../../assets/projets/enigma-engine/engineLogo.png"
imageAlt: "Logo du projet EnigmaEngine"
imagePage: "../../../../assets/projets/enigma-engine/drive-screen6.png"
imagePageAlt: "In-game capture of the EnigmaEngine racing demo"
videoPrevue: true
github: "https://github.com/Enigma-Engine-Team/Enigma-Engine"
---

## Context

Course project in a team of 3, from March 10 to May 20, 2026, which I have kept improving since.

## Goal

Build an engine able to serve as the base of a car game, then prove it with a playable racing demo.

## Stack

C++20, CMake, custom RHI over OpenGL, Jolt Physics, ImGui, RTTR, miniaudio, Assimp, ENet.

<p class="surtitre">Current state</p>

## What the engine already does

The repository holds more than an engine: it builds an editor, a game executable and a scripting SDK, and it runs a small racing game with car selection, menus and cameras.

### A complete editor

Hierarchy, inspector, viewport, content browser, console, material editor, gizmos, undo / redo.

### Vehicle physics

Jolt integrated into the scene model, compound colliders and a VehicleController tunable from the editor.

### Real-time rendering

Deferred PBR, IBL, cascaded directional shadows, SSAO, bloom, FXAA and 2D / 3D text.

### Hot-reloaded scripts

C++ scripts compiled into a DLL, auto-generated reflection and reloading without leaving the editor.

### A believable engine sound

3D audio with miniaudio and sound layers blended according to engine RPM.

### A networking base

ENet client / server with serialized packets to sync player position and rotation.

<p class="surtitre">Explore the project</p>

## Project pages

Each part of the engine has its own page. The tag shows whether it is my own work or a shared team effort.

- **[Physics](/en/projects/enigma-engine/physics/)**\
  Jolt integration, Physicalbody, collisions and VehicleController.\
  *Personal work*
- **[Scripting & Hot Reload](/en/projects/enigma-engine/scripting/)**\
  Script lifecycle, generated reflection, DLL compilation and reloading.\
  *Personal work*
- **[Audio](/en/projects/enigma-engine/audio/)**\
  Spatial audio, listeners, emitters and engine sound built from RPM layers.\
  *Personal work*
- **[Rendering](/en/projects/enigma-engine/rendering/)**\
  Custom RHI, deferred PBR, IBL, shadows, SSAO and post-processing.\
  *Team work*
- **[Reflection & Serialization](/en/projects/enigma-engine/serialization/)**\
  RTTR, JSON scenes and prefabs, save before play and restore.\
  *Team work*
- **[Editor & Tools](/en/projects/enigma-engine/editor-tools/)**\
  ImGui panels, gizmos, shortcuts, undo / redo and duplication.\
  *Team + personal*
- **[AI: chat and actions](/en/projects/enigma-engine/ai/)**\
  AI console inside the editor, connected to a local LLM through Ollama.\
  *In progress*
- **[Team & Review](/en/projects/enigma-engine/team-review/)**\
  Organization, work split, current limits and what comes next.\
  *Team work*
- **[Gallery](/en/projects/enigma-engine/gallery/)**\
  Captures of the editor, the racing demo and the rendering.
