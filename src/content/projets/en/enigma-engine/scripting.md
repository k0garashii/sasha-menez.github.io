---
cle: "enigma-engine-scripting"
titre: "Scripting & Hot Reload"
titreOnglet: "Scripting & Hot Reload | EnigmaEngine"
ordre: 2
part: "Personal work"
surtitre: "Gameplay in C++"
chapo: "I wanted the comfort of Unreal: write a gameplay script in C++, click Hot-Reload, and see its variables appear in the inspector without restarting the editor or losing the scene."
etiquettes: ["C++20", "DLL", "RTTR", "CMake", "Code generation"]
---

<p class="surtitre">User side</p>

## Writing a script

A script inherits from `Script<T>` and marks its editable variables with `ENIGMA_PROPERTY()`. That's it: no registration function to write by hand.

```cpp
class Test : public Script<Test>
{
    ENIGMA_CLASS(Test)
public:
    ENIGMA_PROPERTY()
    float speed = 5.0f;
};
```

The `ScriptManager` then calls the classic game engine lifecycle: `Awake`, `Start`, `Update`, `FixedUpdate` (at the physics rate), `LateUpdate` and `End`, plus `OnCollisionEnter / Stay / Exit` coming from the physics layer. Scripts are kept in one list per stage, and the editor can generate a new script from a template.

<p class="surtitre">Code generation</p>

## Automatically generated reflection

The engine's inspector relies on RTTR: it only shows what is registered in the reflection. Rather than asking users to write those registrations, the engine generates them:

1. **Reading headers**\
   The scripts folder is scanned for `ENIGMA_CLASS` and `ENIGMA_PROPERTY`.
2. **properties.json**\
   Classes, types and default values are written to an intermediate file.
3. **generated_reflection.cpp**\
   A C++ file registers each class in RTTR with the inspector's UI metadata.
4. **Exported entry points**\
   `EnigmaRegisterScriptReflection` and `Unregister` are exported by the DLL.

The C++ type picks the widget: a `float` becomes a drag field, a `bool` a checkbox, a `Vector3D` three fields, a `GameObject*` an object reference. Each script is also added to the editor's component list, with its icon.

<p class="surtitre">The core of the system</p>

## The hot reload pipeline

Reloading is a real production chain, launched in an asynchronous task so the editor is not blocked during compilation:

1. **Unloading**\
   Scripts are unregistered, their reflection and inspector caches cleared.
2. **Generation**\
   JSON, then `generated_reflection.cpp`.
3. **Compilation**\
   `cmake --fresh` then `cmake --build` on the scripts project, output to `build_log.txt`.
4. **Promotion**\
   The most recent DLL and PDB are copied to the expected location.
5. **Loading**\
   Versioned copy `script_reloaded_N.dll`, then `LoadLibrary` and reflection registration.
6. **Reattach**\
   Scripts and their values are reattached to the right scene objects through their UUID.

```cpp
auto AsyncHotReload = []()
{
    UnloadScripts();
    LibLoader::WriteInJson();
    LibLoader::CreateCppFromJson();
    if (!LibLoader::CompileScript()) return;
    if (!LibLoader::LoadScriptDLL())  return;
    Serializer::GetInstance().AttachedScript(SceneManager::GetInstance().GetCurrentScene());
};
Async::GetInstance().CreateTask(AsyncHotReload);
```

<p class="surtitre">What resisted</p>

## Problems solved

### Locked DLL

Windows locks a loaded DLL: it cannot be overwritten while the editor runs. The engine therefore loads a numbered copy, and the original DLL stays free for the next build.

### Stale reflection

Without care, RTTR would keep types pointing to the old DLL's code. Each DLL therefore exports its own unregister function, called before FreeLibrary.

### Keeping the scene

Objects are not recreated: only scripts are detached and reattached, with their property values saved in the scene's scripts file.

> Compilation errors never bring the editor down: each step returns a clean failure, logged in the engine console, and the full build log remains available.

<p class="surtitre">Hindsight</p>

## Limits and next steps

### A deliberately simple parser

Headers are read line by line: a property must fit on the line following its macro. A real parser (or libclang) would make the system more robust.

### More exposed types

Properties currently cover float, int, bool, Vector3D and GameObject\*. Arrays, enums and asset references are the next types to add.
