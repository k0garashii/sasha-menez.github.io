---
cle: "tornade"
titre: "Tornado Simulation in a 3D Environment"
titreCarte: "3D Tornado Simulation"
resume: "Simulating the impact of a tornado using Burgers-Rott equations and vector fields."
titreOnglet: "Tornado Simulation in a 3D Environment | Sasha Menez"
debut: "2025-12"
fin: "2026-01"
duree: "1 week"
datesSurLaPage: false
equipe: "Side Project"
technos: ["Unreal Engine 5", "C++", "Niagara", "HLSL"]
themes: ["Mathematics"]
image: "../../../assets/projets/tornade/TornadoLogo.png"
imageAlt: "Logo du projet Tornado"
github: "https://github.com/k0garashii/TornadoSim"
---

## Description and project goals

The goal was to build a tornado simulation in a 3D environment, including the modeling of the forces and motions involved. The project simulates the dynamic behavior of a tornado using the Burgers-Rott equations in a realistic environment. It was developed with Unreal Engine 5.6.

## Math challenges

- Apply the Burgers-Rott equations in Unreal Engine
- Represent tornado noise with a turbulence force
- Compute the flare factor for a more realistic representation
- Transition from an intake state to an outflow state

## Visual preview

[Tornado Simulation in UE5 | K0garashii](https://www.youtube.com/watch?v=vYBzyeHyQ24)

## How does the tornado work?

In practice, a tornado has several distinct physical characteristics, such as rapid air rotation, low atmospheric pressure at the core, and turbulence forces that influence its dynamic behavior. In this project, I focused on three major physical factors.

### Noise

```cpp
float time = DeltaTime * 0.5f;
FVector Noise = FVector(
    FMath::PerlinNoise2D(FVector2D(elementPos.X + time, elementPos.Y)) * 0.5f,
    0.0f,
    FMath::PerlinNoise2D(FVector2D(elementPos.Z, elementPos.Y + time)) * 0.5f
);
Noise *= TurbulenceStrength;
```

### Gamma (rotational force)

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

### Flow (or velocity field)

It is modeled using the three major components that form a tornado: radial velocity $V_r$, tangential velocity $V_t$, and vertical velocity $V_z$.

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

The final airflow velocity at a given position is obtained by combining these three vector components.

```cpp
FVector BaseVelocity = FinalVr * radial + FinalVtheta * tangential + FinalVz * FVector::UpVector;
```

## Next steps

Now that the visual representation of the tornado is functional and realistic, the next step is to create interactions with surrounding objects. That will be the focus of a future iteration of the project.

## Gallery

![The particle tornado next to a mannequin in Unreal Engine](../../../assets/projets/tornade/image1.png)
