---
cle: "enigma-engine-ia"
titre: "IA : chat et actions"
titreOnglet: "IA : chat et actions | EnigmaEngine"
description: "Console IA dans l'éditeur d'EnigmaEngine : un LLM local via Ollama, et la piste des actions pilotées par la réflexion."
ordre: 7
part: "Travail personnel · en cours"
surtitre: "LLM local"
chapo: "Depuis la fin du projet de cours, je continue à faire évoluer le moteur de mon côté. Le chantier en cours : un assistant intégré à l'éditeur, capable d'abord de répondre, puis d'agir sur la scène."
etiquettes: ["Ollama", "Llama 3", "cpp-httplib", "RTTR"]
---

<p class="surtitre">Fonctionnel</p>

## La console IA

Un panneau `AIConsole` s'ajoute à l'éditeur, à côté de la console de logs. On y écrit une question, on l'envoie avec *Send* ou Ctrl + Entrée, et l'historique s'affiche comme une messagerie, avec défilement automatique.

Le modèle tourne **en local** avec Ollama : le moteur envoie la question en JSON à `127.0.0.1:11434/api/chat` via cpp-httplib. Pas de clé d'API, pas de données envoyées en ligne, et le modèle peut être changé sans toucher au moteur.

```cpp
nlohmann::json body = {
    {"model", "llama3"},
    {"messages", {{{"role", "user"}, {"content", message}}}},
    {"stream", false}
};
auto response = cli.Post("/api/chat", body.dump(), "application/json");
```

> Les erreurs de connexion et les codes HTTP inattendus sont remontés explicitement, pour savoir tout de suite si c'est Ollama qui ne tourne pas.

<p class="surtitre">En cours</p>

## Des actions, pas seulement des réponses

L'objectif est qu'une demande comme « ajoute un rigidbody à la voiture et baisse sa masse » modifie vraiment la scène. Le moteur a déjà ce qu'il faut pour ça : la réflexion RTTR décrit chaque composant, ses propriétés et ses méthodes.

1. **Contexte**\
   Décrire au modèle la scène et les composants disponibles, à partir de la réflexion.
2. **Réponse structurée**\
   Demander une action au format JSON plutôt qu'un texte libre.
3. **Validation**\
   Vérifier que l'objet, le composant et la propriété existent avant d'agir.
4. **Exécution**\
   Appliquer l'action via RTTR, en l'enregistrant dans l'undo / redo.

> État actuel : le chat fonctionne. Le point d'entrée `ApplyAction` existe mais n'est pas encore implémenté. Passer par l'undo / redo est un choix délibéré : une action de l'IA doit toujours pouvoir être annulée.
