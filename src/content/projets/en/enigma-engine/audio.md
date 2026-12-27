---
cle: "enigma-engine-audio"
titre: "Audio"
titreOnglet: "Audio | EnigmaEngine"
ordre: 3
part: "Personal work"
surtitre: "miniaudio"
chapo: "In a racing game, the engine sound carries a large part of the sense of speed. Beyond the audio system itself, I mostly focused on getting a believable car engine out of real recordings."
etiquettes: ["miniaudio", "Audio 3D", "Doppler", "RPM layers"]
---

<p class="surtitre">Architecture</p>

## Three building blocks, modeled on Unity

The system relies on a miniaudio `ma_engine`, wrapped in a single `SoundManager`. On the scene side, two components are enough:

### SoundManager

Initializes the audio engine, keeps the list of emitters and listeners and updates them every frame.

### SoundListener

The player's ears: position and orientation are passed to miniaudio. If there are several, the one on the active game camera takes priority.

### SoundEmitter

Carries one or more sounds and places them at its object's world position. Its volume can be tuned from the inspector.

Each `Sound` exposes what gameplay needs: play, loop, spatialization, volume, pitch, position and velocity. The velocity passed to miniaudio also lets it compute the Doppler effect.

<p class="surtitre">Feel</p>

## A car engine built from RPM layers

A single recording sped up or slowed down quickly sounds wrong. I therefore used eight loops recorded on a Mazda MX-5 at fixed RPM, from 0 to 7,000 rpm. The RPM returned by the `VehicleController` decides how these loops are blended.

Each layer gets a triangle-shaped weight: 1 at its recording RPM, 0 at the RPM of the neighboring layers. At any time, at most two layers are audible and their sum stays constant, which avoids volume jumps.

```cpp
float SoundEmitter::ComputeLayerWeight(float rpm, float min, float center, float max)
{
    if (rpm < min || rpm > max)
        return 0.f;
    if (rpm == center)
        return 1.f;
    if (rpm < center)
        return (rpm - min) / (center - min);
    return 1.f - ((rpm - center) / (max - center));
}
```

<div class="demo-regime">Engine RPM (illustration)</div>

Volume alone is not enough: between two recordings, each layer's pitch is also adjusted so the rev-up stays continuous. Most of the work went into this fine tuning of pitch and volume.

<p class="surtitre">Hindsight</p>

## Limits and next steps

### Mixing

There are no audio buses yet (music, effects, engine) with their own volumes. That is the next piece to add to the SoundManager.

### Load and acceleration

The sound currently depends on RPM alone. Telling acceleration from deceleration ("on load" / "off load" layers) would make the engine feel much more alive.
