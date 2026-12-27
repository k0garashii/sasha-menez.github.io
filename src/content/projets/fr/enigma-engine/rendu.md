---
cle: "enigma-engine-rendu"
titre: "Rendu"
titreOnglet: "Rendu | EnigmaEngine"
description: "Pipeline de rendu d'EnigmaEngine : RHI maison sur OpenGL, deferred PBR, IBL, ombres en cascades, SSAO, bloom et FXAA."
ordre: 4
part: "Travail d'équipe"
surtitre: "OpenGL 4.6"
chapo: "Le rendu a été conçu par Eliott Blesz, qui avait en charge toute la partie graphique du projet. Il repose sur une couche d'abstraction maison (RHI) et sur un pipeline différé physiquement réaliste, pensé pour afficher des voitures et un circuit de manière crédible."
etiquettes: ["RHI", "Deferred", "PBR", "IBL", "CSM", "SSAO", "Bloom", "FXAA"]
---

<p class="surtitre">Abstraction</p>

## Un RHI maison

Le moteur ne fait jamais d'appel OpenGL en dehors du RHI (*Render Hardware Interface*). Le renderer manipule des interfaces inspirées de Vulkan (`IDevice`, `ICommandBuffer`, `IPipeline`, `IDescriptor`, `IFramebuffer`, `ISwapChain`...) et le module `gl_core` en fournit l'implémentation OpenGL.

Chaque passe est décrite comme un pipeline : shaders, format des sommets, mode de culling, profondeur et blending sont déclarés une fois, à la création, plutôt que modifiés à la volée pendant le rendu.

> Tout le projet a été réalisé sur le backend OpenGL du RHI. L'objectif actuel est de faire passer le moteur sur une base Vulkan, en s'appuyant sur cette abstraction.

<p class="surtitre">Une frame</p>

## Le pipeline, passe par passe

1. **Ombres**\
   Shadow maps des lumières directionnelle, spot et point.
2. **G-Buffer**\
   Position, normale, albedo + AO, metal / roughness, clear coat, émissif.
3. **SSAO**\
   Occlusion ambiante en espace écran (64 échantillons), puis flou.
4. **Éclairage différé**\
   PBR, IBL et ombres sur un quad plein écran.
5. **Transparence**\
   Objets transparents en forward, faces arrière puis faces avant.
6. **Bloom**\
   Chaîne de downsample / upsample sur les zones lumineuses.
7. **UI**\
   Widgets, boutons et texte 2D / 3D rendus avec FreeType.
8. **FXAA**\
   Anticrénelage final avant présentation.

Le même renderer sert deux contextes : une instance « éditeur » (grille, gizmos, sélection) et une instance « jeu », celle de la caméra de jeu, affichée dans l'onglet *Game* ou plein écran dans l'exécutable final.

<p class="surtitre">Matériaux et lumière</p>

## PBR et éclairage par l'environnement

Les matériaux suivent le modèle metal / roughness, avec une couche de *clear coat* qui compte beaucoup pour le vernis d'une carrosserie. L'éclairage combine lumières directionnelle, spots (jusqu'à 10) et points (jusqu'à 6).

L'éclairage ambiant vient d'une image HDR : elle est projetée sur un cubemap, d'où l'on précalcule une carte d'irradiance (diffus) et une carte préfiltrée par niveau de rugosité (spéculaire), combinées à une table BRDF.

![Rendu d'une voiture dans EnigmaEngine](../../../../assets/projets/enigma-engine/hero-screen2.png)

<p class="surtitre">Ombres</p>

## Trois types d'ombres

### Directionnelle

Shadow maps en cascades (CSM) stockées dans un texture array, rendues en une passe grâce à un geometry shader. La résolution reste bonne près de la caméra comme au loin.

### Spot

Une shadow map en perspective par spot, échantillonnée dans la passe d'éclairage.

### Point

Cubemaps de profondeur rendues en une passe avec un geometry shader qui duplique la géométrie sur les six faces.

<p class="surtitre">Recul</p>

## Limites et suite

### Le passage à Vulkan

C'est le chantier en cours : le RHI a été pensé avec des concepts Vulkan, et cette migration va vraiment valider l'abstraction, éprouvée jusqu'ici sur OpenGL.

### Moins de draw calls

Les objets hors champ sont déjà écartés par un test frustum / AABB, et les AABB ne sont recalculées que si le transform change. La suite : instancing et tri des draw calls par matériau.
