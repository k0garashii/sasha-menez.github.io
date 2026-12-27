---
cle: "enigma-engine-equipe"
titre: "Team & Review"
titreOnglet: "Team & Review | EnigmaEngine"
ordre: 8
part: "Team work"
surtitre: "Course project"
chapo: "EnigmaEngine was built by three people, from March 10 to May 20, 2026. This page clearly separates what I built from what the team built together, then reviews what is solid, what is young and what comes next."
---

<p class="surtitre">Organization</p>

## The team and how it worked

### Eliott Blesz

Graphics: RHI, shaders, rendering, editor, loaders

### Ugo Szemberg

Architecture, reflection, serialization, multithreading, debug, build

### Sasha Menez

Physics, scripting, audio, tools

### Git and branches

A shared GitHub organization, one branch per major workstream (renderer, editor, AI), merged into dev and then into main.

### Reproducible build

CMake with presets and FetchContent: the 12 dependencies (Jolt, ImGui, RTTR, Assimp, miniaudio, ENet...) are downloaded and built automatically, with no manual install.

<p class="surtitre">Who did what</p>

## My contributions and the shared work

<p class="part">Personal work</p>

- [Physics](/en/projects/enigma-engine/physics/): Jolt integration, Physicalbody, colliders, collisions to scripts, VehicleController
- [Scripting & hot reload](/en/projects/enigma-engine/scripting/): generated reflection, DLL compilation and reloading
- [Audio](/en/projects/enigma-engine/audio/): miniaudio system and engine sound from RPM layers
- [Tools](/en/projects/enigma-engine/editor-tools/) (after the project): UUIDs, undo / redo, duplication
- [AI](/en/projects/enigma-engine/ai/) (after the project): local AI console

<p class="part">Team work</p>

- **Eliott Blesz**: [rendering](/en/projects/enigma-engine/rendering/) (OpenGL RHI, shaders, pipeline), [editor](/en/projects/enigma-engine/editor-tools/), resource loaders
- **Ugo Szemberg**: project architecture, [reflection & serialization](/en/projects/enigma-engine/serialization/), multithreading, debug, CMake build
- **Shared**: math, input, ENet networking, racing demo (cars, track, menus, cameras)

<p class="surtitre">Honest review</p>

## Where the engine stands

The project is still in progress, with Eliott Blesz.

### Solid

Deferred PBR rendering, Jolt and vehicle physics, hot reload, editor, serialization and play mode: all of it already serves the playable demo.

### Still young

The RHI has a single backend (the move to Vulkan is underway), networking syncs positions and rotations without prediction, and the architecture remains a component hierarchy rather than a true ECS.

### Next

AI actions, configurable collision layers, physics queries for scripts, audio buses and a Vulkan base for rendering.

> What I take away: an engine is judged by what it lets you make. Every piece I handled was designed to serve the racing demo, and that constraint is what shaped the code.
