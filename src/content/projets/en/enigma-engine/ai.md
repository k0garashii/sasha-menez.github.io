---
cle: "enigma-engine-ia"
titre: "AI: chat and actions"
titreOnglet: "AI: chat and actions | EnigmaEngine"
ordre: 7
part: "Personal work · in progress"
surtitre: "Local LLM"
chapo: "Since the end of the course project, I have kept improving the engine on my own time. The current work in progress: an assistant built into the editor, first able to answer, then to act on the scene."
etiquettes: ["Ollama", "Llama 3", "cpp-httplib", "RTTR"]
---

<p class="surtitre">Working</p>

## The AI console

An `AIConsole` panel is added to the editor, next to the log console. You type a question, send it with *Send* or Ctrl + Enter, and the history is displayed like a messaging app, with auto-scroll.

The model runs **locally** with Ollama: the engine sends the question as JSON to `127.0.0.1:11434/api/chat` through cpp-httplib. No API key, no data sent online, and the model can be swapped without touching the engine.

```cpp
nlohmann::json body = {
    {"model", "llama3"},
    {"messages", {{{"role", "user"}, {"content", message}}}},
    {"stream", false}
};
auto response = cli.Post("/api/chat", body.dump(), "application/json");
```

> Connection errors and unexpected HTTP codes are reported explicitly, so you know right away when Ollama is not running.

<p class="surtitre">In progress</p>

## Actions, not just answers

The goal is for a request like "add a rigidbody to the car and lower its mass" to actually change the scene. The engine already has what it needs for that: RTTR reflection describes every component, its properties and its methods.

1. **Context**\
   Describe the scene and the available components to the model, from the reflection.
2. **Structured answer**\
   Ask for an action in JSON rather than free text.
3. **Validation**\
   Check that the object, component and property exist before acting.
4. **Execution**\
   Apply the action through RTTR, recording it in undo / redo.

> Current state: the chat works. The `ApplyAction` entry point exists but is not implemented yet. Going through undo / redo is a deliberate choice: an action from the AI must always be reversible.
