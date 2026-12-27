---
cle: "tornade"
titre: "Simulation d'une tornade dans un environnement 3D"
titreCarte: "Simulation d'une tornade dans un environnement 3D"
resume: "Simuler l'impact d'une tornade à l'aide des équations de Burgers-Rott et de champs de vecteurs."
titreOnglet: "Simulation d'une tornade dans un environnement 3D | Sasha Menez"
debut: "2025-12"
fin: "2026-01"
duree: "1 semaine"
datesSurLaPage: false
equipe: "Projet Perso"
technos: ["Unreal Engine 5", "C++", "Niagara", "HLSL"]
themes: ["Mathématiques"]
image: "../../../assets/projets/tornade/TornadoLogo.png"
imageAlt: "Logo du projet Tornado"
github: "https://github.com/k0garashii/TornadoSim"
---

## Description et objectifs du projet

L'objectif était de réaliser une simulation de tornade dans un environnement 3D, incluant la modélisation des forces et des mouvements associés. Le projet vise à simuler le comportement dynamique d'une tornade en utilisant les équations de Burgers-Rott dans un environnement réaliste. Le projet a été développé avec Unreal Engine 5.6.

## Défis mathématiques

- Appliquer les équations de Burgers-Rott sur Unreal Engine
- Représenter le bruit de la tornade à l'aide d'une force de turbulence
- Calculer le facteur d'évasement de la tornade pour une représentation plus réaliste
- Transiter d'un état d'aspiration à un état d'expulsion

## Représentation visuelle

[Tornado Simulation in UE5 | K0garashii](https://www.youtube.com/watch?v=vYBzyeHyQ24)

## Comment fonctionne la tornade ?

Concrètement, une tornade possède plusieurs caractéristiques physiques distinctes, telles que la rotation rapide de l'air, une pression atmosphérique basse au centre et des forces de turbulence qui influencent son comportement dynamique. Dans ce projet, je me suis concentré sur trois facteurs physiques majeurs.

### Le bruit

```cpp
float time = DeltaTime * 0.5f;
FVector Noise = FVector(
    FMath::PerlinNoise2D(FVector2D(elementPos.X + time, elementPos.Y)) * 0.5f,
    0.0f,
    FMath::PerlinNoise2D(FVector2D(elementPos.Z, elementPos.Y + time)) * 0.5f
);
Noise *= TurbulenceStrength;
```

### Le gamma (force de rotation)

```cpp
//Initial parameters
FVector transformPos = spellPos;
float z = elementPos.Z - transformPos.Z;

elementPos.Z = 0;
transformPos.Z = 0;

float dist = FVector::Distance(elementPos, transformPos);

FVector radial = elementPos - transformPos;
radial.Normalize();
FVector tangential = FVector::UpVector.Cross(radial);

float height = FMath::Max(0.f, z);
float height01 = FMath::Clamp(height / TornadoHeight, 0.f, 1.f);

// Gamma calculation based on height
float gammaAtHeight = FMath::Lerp(
    GammaBase,
    GammaTop,
    FMath::Pow(height01, GammaExponent)
);
```

### L'écoulement (ou champ de vitesse)

Il est modélisé à l'aide des trois éléments majeurs qui forment une tornade : la vitesse radiale $V_r$, la vitesse tangente $V_t$ et la vitesse verticale $V_z$.

```cpp
// Switch from suction (-Vr) to outflow (+Vr)
float Suction = -A * dist;
float PushOut = A * dist * FlareStrength;

float Vtheta = gammaAtHeight / (2 * PI * dist) * (1 - FMath::Exp(-A * dist * dist / (2 * Nu)));
float Vz = 2 * A * z;
// Flare factor (0 at bottom, 1 at top with a smooth transition)
float t = FMath::Clamp((height01 - OutflowHeightStart) / (1.0 - OutflowHeightStart), 0.0, 1.0);
// SmoothStep formula
float FlareFactor = t * t * (3.0 - 2.0 * t);

// Combine velocities to get the final speed for each component
float FinalVr = FMath::Lerp(Suction, PushOut, FlareFactor);
float FinalVtheta = Vtheta * (1.0 - (FlareFactor * 0.5));
float FinalVz = Vz * (1.0 - FlareFactor);
```

La vitesse finale du flux d'air à une position donnée est obtenue en combinant ces trois composantes vectorielles.

```cpp
FVector BaseVelocity = FinalVr * radial + FinalVtheta * tangential + FinalVz * FVector::UpVector;
```

## Ouverture

Maintenant que la représentation visuelle de la tornade est fonctionnelle et réaliste, il reste à créer les interactions avec les objets environnants. C'est ce qui sera poursuivi dans une future itération du projet.

## Galerie

![La tornade de particules à côté d'un mannequin dans Unreal Engine](../../../assets/projets/tornade/image1.png)
