---
cle: "systeme-solaire"
titre: "Simulation de système solaire"
titreCarte: "Système solaire"
resume: "Reproduction du système solaire avec champs gravitationnels et algorithme de Verlet."
titreOnglet: "Simulation de système solaire | Sasha Menez"
description: "Présentation d'une simulation du système solaire sous Unity, basée sur l'algorithme de Verlet et la gestion des champs gravitationnels."
debut: "2025-11"
fin: "2025-12"
duree: "2 semaines"
equipe: "Groupe de 3"
technos: ["Unity", "C#"]
themes: ["Mathématiques", "Physique"]
image: "../../../assets/projets/systeme-solaire/image1.png"
imageAlt: "Visuel principal du projet Solar System"
---

## Aperçu du projet

Projet réalisé dans le cadre des cours sur Unity en 2 semaines pour reproduire le système solaire à l'aide de champs gravitationnels et de l'algorithme de Verlet.

L'objectif était de reproduire le comportement global du système solaire dans une simulation temps réel exploitable visuellement. Le projet mêle modélisation physique, intégration numérique, analyse dimensionnelle et habillage visuel du résultat.

## Objectif du projet

Le projet consistait à reproduire le système solaire dans Unity en simulant les interactions gravitationnelles entre les corps célestes. Pour cela, nous avons utilisé l'algorithme de Verlet afin d'intégrer les mouvements, tout en adaptant l'échelle des distances et du temps pour rendre la simulation stable et lisible.

### Points déjà définis

- Projet réalisé dans le cadre des cours
- Développé sous Unity en 2 semaines
- Reproduction du système solaire
- Simulation basée sur l'algorithme de Verlet

![Vue principale de la simulation du système solaire](../../../assets/projets/systeme-solaire/image1.png)

## Défis mathématiques

- Appliquer des formules physiques dans une simulation exploitable
- Gérer les ordres de grandeur gigantesques du système solaire dans Unity
- Régler l'écoulement du temps pour conserver des orbites lisibles
- Coordonner le travail de groupe dans un délai court
- Habiller le projet pour obtenir un rendu clair et présentable

### Simulation gravitationnelle et algorithme de Verlet

Chaque astre reçoit une accélération issue du champ gravitationnel généré par les autres corps. L'algorithme de Verlet permet ensuite d'actualiser les positions de manière stable, en limitant les dérives numériques et en conservant un comportement orbital crédible sur la durée.

$$
\vec{F}_{12} = -G \frac{m_1 m_2}{r^3}\vec{r}
$$

$$
\vec{x}_{t+\Delta t} = 2\vec{x}_t - \vec{x}_{t-\Delta t} + \vec{a}_t \Delta t^2
$$

### Gestion des échelles et du temps

Un des enjeux majeurs du projet était de faire cohabiter dans Unity des masses, distances et vitesses gigantesques. Il a fallu travailler l'analyse dimensionnelle, choisir des facteurs d'échelle cohérents et accélérer le temps de manière contrôlée pour garder une simulation lisible, stable et démonstrative.

![Vue de la simulation utilisée pour illustrer les orbites](../../../assets/projets/systeme-solaire/image2.png)

## Travail réalisé sur le projet

Je me suis particulièrement concentré sur l'application de l'algorithme de Verlet, l'analyse dimensionnelle de la simulation et l'habillage du projet pour rendre le résultat clair et présentable.

## Galerie

![Logo du projet système solaire](../../../assets/projets/systeme-solaire/SolarSystem_Logo.avif)

![Capture du projet système solaire 3](../../../assets/projets/systeme-solaire/image3.png)

![Capture du projet système solaire 4](../../../assets/projets/systeme-solaire/image4.png)

![Capture du projet système solaire 5](../../../assets/projets/systeme-solaire/image5.png)
