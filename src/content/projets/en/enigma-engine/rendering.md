---
cle: "enigma-engine-rendu"
titre: "Rendering"
titreOnglet: "Rendering | EnigmaEngine"
ordre: 4
part: "Team work"
surtitre: "OpenGL 4.6"
chapo: "Rendering was designed by Eliott Blesz, who was in charge of the whole graphics side of the project. It relies on a custom abstraction layer (RHI) and on a physically based deferred pipeline, designed to show cars and a race track convincingly."
etiquettes: ["RHI", "Deferred", "PBR", "IBL", "CSM", "SSAO", "Bloom", "FXAA"]
---

<p class="surtitre">Abstraction</p>

## A custom RHI

The engine never makes OpenGL calls outside the RHI (*Render Hardware Interface*). The renderer works with Vulkan-inspired interfaces (`IDevice`, `ICommandBuffer`, `IPipeline`, `IDescriptor`, `IFramebuffer`, `ISwapChain`...) and the `gl_core` module provides the OpenGL implementation.

Each pass is described as a pipeline: shaders, vertex format, culling mode, depth and blending are declared once, at creation, instead of being changed on the fly while rendering.

> The whole project was built on the RHI's OpenGL backend. The current goal is to move the engine onto a Vulkan base, building on this abstraction.

<p class="surtitre">One frame</p>

## The pipeline, pass by pass

1. **Shadows**\
   Shadow maps for directional, spot and point lights.
2. **G-Buffer**\
   Position, normal, albedo + AO, metal / roughness, clear coat, emissive.
3. **SSAO**\
   Screen-space ambient occlusion (64 samples), then blur.
4. **Deferred lighting**\
   PBR, IBL and shadows on a full-screen quad.
5. **Transparency**\
   Transparent objects in forward, back faces then front faces.
6. **Bloom**\
   Downsample / upsample chain on bright areas.
7. **UI**\
   Widgets, buttons and 2D / 3D text rendered with FreeType.
8. **FXAA**\
   Final anti-aliasing before presentation.

The same renderer serves two contexts: an "editor" instance (grid, gizmos, selection) and a "game" instance, the game camera's view, shown in the *Game* tab or full screen in the final executable.

<p class="surtitre">Materials and light</p>

## PBR and image-based lighting

Materials follow the metal / roughness model, with a *clear coat* layer that matters a lot for car paint. Lighting combines a directional light, spots (up to 10) and point lights (up to 6).

Ambient lighting comes from an HDR image: it is projected onto a cubemap, from which an irradiance map (diffuse) and a map prefiltered per roughness level (specular) are precomputed, combined with a BRDF lookup table.

![A car rendered in EnigmaEngine](../../../../assets/projets/enigma-engine/hero-screen2.png)

<p class="surtitre">Shadows</p>

## Three kinds of shadows

### Directional

Cascaded shadow maps (CSM) stored in a texture array, rendered in a single pass with a geometry shader. Resolution stays good both near the camera and far away.

### Spot

One perspective shadow map per spot, sampled in the lighting pass.

### Point

Depth cubemaps rendered in a single pass with a geometry shader that duplicates geometry onto the six faces.

<p class="surtitre">Hindsight</p>

## Limits and next steps

### Moving to Vulkan

This is the work in progress: the RHI was designed around Vulkan concepts, and this migration will truly validate the abstraction, proven on OpenGL so far.

### Fewer draw calls

Off-screen objects are already discarded by a frustum / AABB test, and AABBs are only recomputed when the transform changes. Next: instancing and sorting draw calls by material.
