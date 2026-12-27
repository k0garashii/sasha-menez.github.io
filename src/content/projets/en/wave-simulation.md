---
cle: "vagues"
titre: "Wave simulation in Unreal Engine"
titreCarte: "Wave Simulation"
resume: "Gerstner waves computed on the GPU that react to the depth of the terrain."
titreOnglet: "Wave simulation in Unreal Engine | Sasha Menez"
debut: "2026-11"
fin: "2026-12"
duree: "3 weeks"
equipe: "Cross-curriculum"
technos: ["Unreal Engine 5", "C++", "HLSL"]
themes: ["Mathematics"]
image: "../../../assets/projets/vagues/image1.jpg"
imageAlt: "Vagues simulées arrivant sur une plage dans Unreal Engine"
videoPrevue: true
---

## Project overview

A C++ and HLSL plugin that computes the waves of a beach in real time on the GPU, taking the depth of the terrain into account.

WaveSim is the simulation part of Hofund, a tech art project made in Unreal Engine 5.7 by a team of Game Art and Game Programming students. The plugin provides the motion of the water; the team's materials, foam and splashes give it its final look.

![Simulated waves reaching the beach](../../../assets/projets/vagues/image1.jpg)

## My role: the WaveSim plugin

- **Compute shader**: computing the waves in HLSL, on the GPU.
- **Unreal integration**: a global shader dispatched through the Render Dependency Graph, from an actor placed in the level.
- **Artist-side settings**: direction, wavelength and steepness of each wave in a Data Asset.
- **Debug tools**: displaying the computed points and normals in the scene.

![The wave simulator and its textures in the Unreal editor](../../../assets/projets/vagues/editor.jpg)

## Gerstner waves

The model combines Gerstner waves with the Fournier & Reeves model.

A simple sine wave only moves the surface up and down. A Gerstner wave also moves each point horizontally, which sharpens the crests and flattens the troughs. The shader sums several waves, each with its direction $D$, wavelength $\lambda$ and steepness $Q$.

$$
\Delta_{xy} = \sum_i \frac{Q_i}{k_i} D_i \cos\varphi_i \qquad \Delta_z = \sum_i \frac{Q_i}{k_i} \sin\varphi_i
$$

## Waves that feel the bottom

Near the shore, a wave keeps its frequency but slows down: its wavelength shrinks. The shader reads the depth $h$ from the landscape heightmap and derives a local wavenumber from it.

$$
k_\infty = \frac{2\pi}{\lambda} \qquad \omega = \sqrt{g\,k_\infty} \qquad k(h) = \frac{k_\infty}{\sqrt{\tanh(k_\infty h)}}
$$

Applying this number directly would break the continuity of the waves, because the depth changes from one point to the next. The phase is therefore accumulated along the direction of the wave, in 100 steps, instead of being computed from the position alone.

$$
\varphi(s,t) = \int_0^{s} k\big(h(s')\big)\,ds' + \omega t
$$

## From the shader to the water material

1. Each frame, the actor sends the waves, the time and the heightmap to the compute shader.
2. The shader writes two textures: displacement (with the depth in the alpha channel) and normals.
3. The water material reads them to deform the surface, using the position and size of the area sent by the plugin.
4. A second plugin of the project, BuoyancySim, reads the displacement texture to make objects float.

The simulation relies on the server's time, so that every player can compute the same waves at the same moment.

### Limits and next steps

Waves bunch up near the shore but do not change direction: the phase only follows each wave's initial direction, so there is no real refraction. Breaking waves are not simulated either. The phase accumulation is also the most expensive part of the shader, since it is redone for every pixel and every wave.
