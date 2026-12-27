---
cle: "enigma-engine-serialisation"
titre: "Reflection & Serialization"
titreOnglet: "Reflection & Serialization | EnigmaEngine"
ordre: 5
part: "Team work"
surtitre: "RTTR + JSON"
chapo: "Designed by Ugo Szemberg along with the project architecture, this is the invisible piece that holds the rest together: thanks to reflection, a component declared once is shown in the inspector, saved in the scene and restored after play mode."
etiquettes: ["RTTR", "nlohmann/json", "UUID", "Prefabs"]
---

<p class="surtitre">Declare once</p>

## One declaration, three uses

Each component registers its properties in RTTR, along with a `UIData` metadata describing how to edit it (drag field, integer, checkbox, vector, color, object reference...).

```cpp
rttr::registration::class_<SoundEmitter>("SoundEmitter")
    .constructor<>()(rttr::policy::ctor::as_raw_ptr)
    .property("Volume", &SoundEmitter::GetVolume, &SoundEmitter::SetVolume)
        (rttr::metadata(UI_DATA_METADATA_KEY, UIData(EUIType::DRAG_FLOAT, 0.f, 20.f)));
```

### Inspector

The editor walks the properties and picks the widget from the metadata, with no component-specific UI code.

### Saving

The serializer walks the same properties, recursively, to write and read the JSON.

### Scripts

User scripts go through the same path, with reflection generated at compile time.

<p class="surtitre">Files</p>

## What gets saved

| File | Content |
| --- | --- |
| `.scene` | Object hierarchy and components, skybox, editor camera position. |
| `.script` | Attached scripts and their property values, stored by object UUID. |
| `.prefab` | An object and all its children, which can be instantiated in any scene. |
| `.mat` | Parameters and textures of a material, edited in the material editor. |

Scripts are stored separately on purpose: they live in a reloadable DLL, and keeping them apart from the scene lets them be reattached after a hot reload without reloading everything else.

<p class="surtitre">Play mode</p>

## Playing without breaking anything

As in Unity, everything that changes during a test run (positions, script values, destroyed objects) must disappear when the game stops.

1. **Play**\
   `SaveBeforePlay` writes the scene to a temporary file.
2. **Game**\
   Physics, scripts and audio freely modify the scene.
3. **Stop**\
   `ResetAfterPlay` clears the scene and rebuilds it from the temporary file.
4. **Reattach**\
   Scripts are reattached to their objects, then the temporary file is deleted.

<p class="surtitre">Hindsight</p>

## Limits and next steps

### Binary format

JSON is readable and easy to debug, but heavy for a final build. A binary format for the game executable would speed up loading.

### Versioning

Files carry no version number: renaming a property can make an old scene unreadable. A migration system would be the next step.
