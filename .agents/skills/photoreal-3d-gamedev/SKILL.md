---
name: photoreal-3d-gamedev
description: >-
  Production-grade look-development, photorealistic 3D scene critique, and full-stack real-time
  game development engineering skill. Use when building or rescuing photorealistic 3D scenes
  (Blender/Cycles/AgX, Unreal, Unity, Godot, Three.js), diagnosing why a render feels like a
  video game or plastic 3D cartoon, designing lighting/shadows/reflections/materials/atmosphere/water/foliage,
  implementing character shading, VFX, audio, world building, game feel, or optimizing frame
  budgets across modern real-time and path-traced pipelines.
---

# Photorealistic 3D Look-Dev & Game Development Engineering

A unified production standard combining **live-action look-development diagnostics** (how to stop renders from looking like video games) with **full-stack real-time game engineering** across rendering, environments, characters, game feel, audio, and GPU performance.

---

## 1. The Live-Action Diagnostic: Find the Distance Where Illusion Breaks

Never tweak a 3D scene blindly at full resolution. Run **progressive three-camera preview rounds** (e.g., `1024×864` or `720p/1080p` stills, **same 3 locked cameras every round**: Wide establishing shot → Medium hero prop/area → Tight close-up).

Inspect from wide to tight and ask one question: **At what distance does it start to feel like a video game?** Spend the next 10 minutes fixing *only* what breaks at that distance.

### The 4 Golden Look-Dev Laws

1. **Put Something Behind the Camera (Reflection Context)**
   - If windows or glossy surfaces look "painted on," turn the camera around: what is behind the camera for the glass to reflect?
   - An empty HDRI sky washes glass into a flat mirror. Place physical off-camera blocker geometry (even two gray building cubes) behind the camera and slide them until they break up the sky reflection just enough to reveal interior depth (e.g., a lamp inside).
2. **Follow the Seams (Coplanar & Multi-Angle Audits)**
   - **Coplanar Z-fighting / Black Seams:** Two surfaces sitting in the exact same plane create dark seam artifacts. Offset abutting trim/caps physically (e.g., move a stone cap out `15 mm`).
   - **Multi-Angle Penetration Checks:** Props that look clean from the front often clip from above or oblique angles (e.g., bouquet stems poking straight through wrapping paper inside a bike basket). Inspect hero props from top-down and off-axis angles.
   - **Photogrammetry for Organic Randomness:** Do not hand-place or procedurally fake micro-clutter that is hard to make feel genuinely random (fallen twigs, pavement debris, weathered lions/ornaments). Use real photogrammetry scans and vetted asset libraries (e.g., Poly Haven).
3. **Count the Bulbs in the Lantern (Physical Light Anatomy)**
   - Never fake practical fixtures with flat, uniformly glowing emissive panes.
   - Turn pane emission down, model the actual bulb and filament (or emissive core) *inside* the fixture, and let the side glass catch real internal reflections. Seeing the bulb + its reflection in the glass immediately communicates physical depth.
4. **Character Close-Ups: Base Mesh First, Eyes First**
   - Do not try to procedurally sculpt photorealistic human faces/eyelids from scratch in code. Start with a high-quality base mesh or AI 3D scan, then refine in Blender.
   - **Refinement Priority:** **Eyes first** → **Skin** → **Hair**.
   - **Geometry/Shading Beats Sample Count:** If pupils/irises look soft at `48` samples, do not blindly crank samples. Rework iris geometry, cornea refraction, and shader contrast first — crisp irises read cleanly even at `18` samples, whereas soft shading stays muddy at `48+`.

---

## 2. Standard Production Workflows

### Workflow A: Starting a Scene from Scratch (Live-Action Film Set Protocol)
1. **Real-World Foundations:** Build to real-world metric dimensions. Use physically based rendering (`Cycles` + `AgX` color management offline; linear HDR + `ACES`/`AgX` in real-time engines).
2. **Low-Res Camera Blockout First:** Lock camera focal length, sensor size, and camera move at low resolution *before* detailing geometry or shaders.
3. **3-Camera Still Gate:** Render and save three fixed reference stills: **Wide**, **Medium**, and **Close-Up**.
4. **Human Scale Audit:** Verify door heights, step risers/treads, railings, and props against a human scale reference (`~1.75 m`).
5. **Motivated Lighting & Reflection Context:** Light from a clear physical direction (sun/sky + motivated practicals). Place real off-camera blockers so windows have something to reflect. Set physical aperture/focus/Depth of Field for the subject.
6. **Lived-In Environmental Storytelling:** Break CG perfection by showing human use:
   - Wear down the center of steps and pathways.
   - Leave damp patches / roughness drops where water collects.
   - Vary surface roughness and edge wear where hands touch metal, doors, and rails.
7. **Approval Gate:** Present the 3 stills before rendering full sequences or baking final lightmaps.

### Workflow B: Rescuing an Existing "Video Game / Plastic" Render
Preserve composition, lens, and camera timing while systematically removing CG giveaways:
1. **Select 2–3 Weakest Frames:** Pick the exact frames where the illusion is most likely to fall apart. Render only those at `720p` or `1080p`. Reuse those exact frames every round.
2. **Diagnose Top 3 Giveaways:** Explicitly audit and name the three worst offenders across:
   - Missing or detached **contact shadows** / ambient occlusion
   - Flat, empty, or incorrect **reflections** (missing off-camera blockers / wrong Fresnel)
   - Visible **texture repetition** / tiling / uniform roughness
   - **Clipping / coplanar seams** / floating geometry
3. **Single-Variable A/B Loop:** Attack the worst issue first. **Lock exposure**, change **one** thing, and compare matching crops side by side. Undo anything that does not measurably improve realism.
4. **Bounded Convergence:** Stop after **2 rounds** (or sooner if the frame holds up). Present before/after pairs, flag remaining issues, and wait for approval before full-sequence rendering.

---

## 3. Full-Stack 3D & Game Development Architecture Map

Load the targeted reference manual below based on the subsystem you are architecting or debugging:

| Domain | Core Systems Covered | Reference Manual |
| :--- | :--- | :--- |
| **AI-Generated PBR, Architectural Density, Volumetrics & Compositing** | Image-generated seamless orthographic PBR textures + auto-derived Normal/Roughness/Height maps, Hero Murals/Decals, Poly Haven API, 3-Tier Macro/Mid/Micro Geometry Density, Volumetric God Rays, Standing Water Mirrors, Blender Compositor AgX/Glare/Lens/Grain | [ai-pbr-environment-pipeline.md](./references/ai-pbr-environment-pipeline.md) |
| **Lighting, Shadows, Reflections, RT & PBR Materials** | GI (DDGI, Lumen, Surfel, SSGI, Baked, SH), IBL/IES/ReSTIR, CSM/VSM/PCSS/Contact Shadows/GTAO, SSR/Planar/RT/Box-Projected Cubemaps, BVH/Path Tracing/SVGF/NRD, Metallic-Roughness PBR, POM, Triplanar, SSS, Clear Coat, Anisotropy, Anti-Tiling, Decals, Weathering | [rendering-lighting-materials.md](./references/rendering-lighting-materials.md) |
| **Geometry, Atmosphere, Water, Foliage, Camera, AA & World Building** | LOD/HLOD/Nanite Meshlets, GPU-Driven Indirect Draw, Weighted Normals, Trim Sheets, Rayleigh/Mie Sky, Volumetric Froxel Fog, FFT/Gerstner Water & Caustics, Pivot Painter Wind, Alpha-to-Coverage, AgX/ACES/EV100/DoF/Bokeh, TAA/TSR/DLSS/FSR/XeSS, World Partition/PCG/Composition | [worlds-environments-postfx.md](./references/worlds-environments-postfx.md) |
| **Characters, Animation, VFX, Physics, Game Feel, Audio & Performance** | Control Rig, Full-Body/Foot IK, Motion Matching, Root Motion, Cloth/Strand Hair, Eye & Skin Shading, GPU/Niagara VFX, Fracture/Physics, Hit Stop/Coyote Time/Input Buffering/Juice, Spatial HRTF/Occlusion/Convolution Reverb, Frame Budgets/GPU Profiling/PSO Precaching/Render Graph | [gameplay-characters-audio-perf.md](./references/gameplay-characters-audio-perf.md) |

---

## 4. Mandatory Verification Gates

Before declaring a 3D scene, look-dev pass, or game slice complete:
1. **3-Distance Look-Dev Check:** Inspect Wide, Medium, and Tight crops at locked exposure. Confirm zero painted-on windows, zero coplanar seams, zero clipping, and believable contact shadows.
2. **Physical Scale & Material Sanity:** Confirm albedo values stay within physical reflectance bounds (no pure `#000000` or `#ffffff` diffuse), roughness has macro + micro variation, and practical lights have physical housing/bulb depth.
3. **Real-Time Budget & Feel Check (Games):** Verify frame time against target budget (`16.6 ms` for 60 FPS, `8.3 ms` for 120 FPS), zero shader-compilation hitching (PSO precaching), responsive input feel (coyote time / input buffering where applicable), and clean spatial audio mix.
