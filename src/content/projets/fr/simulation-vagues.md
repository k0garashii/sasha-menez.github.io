---
cle: "vagues"
titre: "Simulation de vagues sous Unreal Engine"
titreCarte: "Simulation de vagues"
resume: "Des vagues de Gerstner sur GPU, qui réagissent à la profondeur."
titreOnglet: "Simulation de vagues sous Unreal Engine | Sasha Menez"
description: "WaveSim : plugin Unreal Engine en C++ et HLSL qui simule des vagues de Gerstner sur GPU selon la profondeur du terrain."
debut: "2026-11"
fin: "2026-12"
duree: "3 semaines"
equipe: "Inter-cursus"
technos: ["Unreal Engine 5", "C++", "HLSL"]
themes: ["Mathématiques"]
image: "../../../assets/projets/vagues/image1.jpg"
imageAlt: "Vagues simulées arrivant sur une plage dans Unreal Engine"
videoPrevue: true
---

## Aperçu du projet

Un plugin C++ et HLSL qui calcule en temps réel, sur le GPU, les vagues d'une plage en tenant compte de la profondeur du terrain.

WaveSim est la partie simulation de Hofund, un projet techart réalisé sous Unreal Engine 5.7 par une équipe d'étudiants en Game Art et en Game Programming. Le plugin fournit le mouvement de l'eau ; les matériaux, l'écume et les éclaboussures de l'équipe lui donnent son aspect final.

![Vagues simulées arrivant sur la plage](../../../assets/projets/vagues/image1.jpg)

## Mon rôle : le plugin WaveSim

- **Compute shader** : calcul des vagues en HLSL, sur le GPU.
- **Intégration Unreal** : un global shader lancé via le Render Dependency Graph, depuis un acteur posé dans le niveau.
- **Réglages côté artistes** : direction, longueur d'onde et cambrure de chaque vague dans un Data Asset.
- **Outils de debug** : affichage des points et des normales calculés dans la scène.

![Le simulateur de vagues et ses textures dans l'éditeur Unreal](../../../assets/projets/vagues/editor.jpg)

## Des vagues de Gerstner

Le modèle combine les vagues de Gerstner et celui de Fournier & Reeves.

Une simple sinusoïde ne fait que monter et descendre la surface. Une vague de Gerstner déplace aussi chaque point à l'horizontale, ce qui resserre les crêtes et aplatit les creux. Le shader additionne plusieurs vagues, chacune avec sa direction $D$, sa longueur d'onde $\lambda$ et sa cambrure $Q$.

$$
\Delta_{xy} = \sum_i \frac{Q_i}{k_i} D_i \cos\varphi_i \qquad \Delta_z = \sum_i \frac{Q_i}{k_i} \sin\varphi_i
$$

## Des vagues qui sentent le fond

Près du rivage, une vague garde sa fréquence mais ralentit : sa longueur d'onde diminue. Le shader lit la profondeur $h$ dans la heightmap du terrain et en déduit un nombre d'onde local.

$$
k_\infty = \frac{2\pi}{\lambda} \qquad \omega = \sqrt{g\,k_\infty} \qquad k(h) = \frac{k_\infty}{\sqrt{\tanh(k_\infty h)}}
$$

Appliquer ce nombre directement casserait la continuité des vagues, car la profondeur change d'un point à l'autre. La phase est donc accumulée le long de la direction de la vague, en 100 pas, au lieu d'être calculée à partir de la seule position.

$$
\varphi(s,t) = \int_0^{s} k\big(h(s')\big)\,ds' + \omega t
$$

## Du shader au matériau de l'eau

1. À chaque frame, l'acteur envoie les vagues, le temps et la heightmap au compute shader.
2. Le shader écrit deux textures : le déplacement (avec la profondeur dans le canal alpha) et les normales.
3. Le matériau de l'eau les lit pour déformer la surface, grâce à la position et à la taille de la zone transmises par le plugin.
4. Un second plugin du projet, BuoyancySim, relit la texture de déplacement pour faire flotter des objets.

La simulation s'appuie sur le temps du serveur, pour que tous les joueurs puissent calculer les mêmes vagues au même moment.

### Limites et suite

Les vagues se resserrent près du bord mais ne changent pas de direction : la phase suit uniquement la direction de départ de chaque vague, il n'y a donc pas de vraie réfraction. Le déferlement n'est pas simulé non plus. L'accumulation de la phase est aussi la partie la plus coûteuse du shader, car elle est refaite pour chaque pixel et chaque vague.
