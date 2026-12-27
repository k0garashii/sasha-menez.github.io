---
cle: "enigma-engine-outils"
titre: "Editor & Tools"
titreOnglet: "Editor & Tools | EnigmaEngine"
ordre: 6
part: "Team + personal"
surtitre: "ImGui docking"
chapo: "An engine is useless if you cannot build a scene with it. The editor, built by Eliott Blesz, is a standalone executable, with the panels you would expect from Unity or Unreal. I added undo / redo, unique identifiers and duplication to it."
etiquettes: ["ImGui", "ImGuizmo", "Undo / Redo", "UUID"]
---

<p class="surtitre">Team work</p>

## The editor panels

![The EnigmaEngine editor with the hierarchy, viewport, inspector and content browser](../../../../assets/projets/enigma-engine/editor-screen1.png)

### Hierarchy

Scene tree, object creation, selection and deletion.

### Viewport & Game

Editing view with a free camera, gizmos and picking, plus the game camera view.

### Inspector

Components and properties generated from RTTR reflection, scripts included.

### Content browser

Asset browsing: models, materials, prefabs, scenes, sounds.

### Console

Engine logs and script compilation feedback.

### Material editor

Editing PBR materials and their textures, saved as &lt;code>.mat&lt;/code>.

![Editing a material in EnigmaEngine](../../../../assets/projets/enigma-engine/editor-material-screen3.png)

<p class="part">Personal work</p>

<p class="surtitre">Ctrl + Z / Ctrl + Y</p>

## Undo / Redo

Every change to the scene records an `Action` that knows how to revert it: a closure, the UUID of the affected object and, when needed, a JSON snapshot. Actions cover object creation and deletion, parenting, transforms (position, rotation, scale) and adding or removing components.

The trick lies in the symmetry. During an undo, the manager switches to the `REDO` context: while modifying the scene, the inverse action records its own inverse… onto the redo stack. There is no "redo" code to write for each operation.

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

### Why UUIDs

Undoing a deletion recreates the object: its memory address changes. An action therefore never keeps a pointer, only the object's 128-bit identifier, which also survives saving and hot reload.

### JSON snapshots

A deletion serializes the object and its children before destroying them. Undoing it means deserializing it, reusing the scene serializer.

> **Duplication (Ctrl + D)**: it also reuses the serializer. The selected object is serialized with its children and components, then deserialized under the same parent. Script values are not copied yet.

<p class="surtitre">Getting started</p>

## Shortcuts

| Action | Input |
| --- | --- |
| Free camera | Hold left click + ZQSD / A E |
| Panning | Hold mouse wheel |
| Translate / rotate / scale gizmo | W / R / E |
| Save / new scene | Ctrl + S / Ctrl + N |
| Undo / redo | Ctrl + Z / Ctrl + Y |
| Duplicate | Ctrl + D |

<p class="surtitre">Hindsight</p>

## Limits and next steps

### Scripts in the history

Changes to script values cannot be undone yet, because their types live in the reloadable DLL.

### Bounded history

The stacks have no size limit and a new action does not clear the redo stack yet. Those are the next two fixes.
