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


---

<!-- Reference: references/ai-pbr-environment-pipeline.md -->

# AI-Generated PBR Textures, Architectural Density, Volumetrics & Cinema Compositing

Production pipeline for achieving AAA / cinema-grade photorealism in Blender Cycles (and real-time game engines) — eliminating the "smooth procedural CG" look by combining **image-generated / photographic PBR textures**, **3-tier geometry density**, **volumetric light transport**, and **optical compositing**.

---

## 1. Zero Bare Procedural Slop: Image-Generated & Photographic PBR Rule

Bare procedural noise nodes (`ShaderNodeTexNoise` alone) almost always read as smooth, plastic CG up close. For every primary architectural and hero material:

1. **Generate or Fetch True PBR Albedo Textures:**
   - **Image-Generated Seamless Orthographic Albedo:** Generate flat, shadowless, `90°` straight-on `1:1` seamless textures (e.g., weathered European limestone ashlar, cracked pool tiles with grime, wet cobblestone, rusted steel, peeling plaster, aged cast bronze).
   - **Hero Storytelling Art & Decals:** Generate bespoke 2D murals, enamel signage (`"DOUCHES"`, `"2 m 60"`), weathered posters, and graffiti overlays with alpha masks so environments carry real human history rather than generic tiled walls.
   - **Photogrammetry & Verified Libraries:** Pull real scanned assets, HDRIs, and micro-debris (twigs, rubble, foliage) via the **Poly Haven public API** (`https://api.polyhaven.com/assets`, custom `User-Agent` header) when available.
2. **Derive Full PBR Maps Automatically (Normal, Roughness, Height/AO):**
   - Never plug an albedo image into `Base Color` and leave `Roughness` as a flat constant!
   - Convert the albedo in Python (`numpy` / `OpenCV`) with wrap-padding (`np.pad(..., mode="wrap")`) into:
     - **Height / Bump Map:** High-pass + luminance inverted for mortar grooves/cracks.
     - **Tangent-Space Normal Map:** Sobel `dx/dy` gradients from the height field (`Non-Color` color space in Blender).
     - **Roughness Map:** Mapped to physical bounds (e.g., `0.45–0.92` for dry weathered stone, `0.02–0.06` inside wet puddle masks, `0.16–0.58` for aged bronze).
3. **Break Tiling & Layer Weathering:**
   - Blend macro low-frequency grime/water-streak multipliers over tiled UV maps (World/Object Z-gradient for rising damp/mold along floor bases + drips under windowsills/pipes).
   - Layer **Wetness / Standing Water Masks** directly in the shader: darken porous albedo (`×0.35–0.45`), drop roughness to `0.02–0.04`, flatten surface bump to `~0.005`, and boost `Coat Weight = 1.0`.

---

## 2. The 3-Tier Architectural & Clutter Density Law

Scenes look like empty game levels when they lack multi-scale detail. Always build in three explicit geometric tiers:

| Tier | Scale | Examples | Rules |
| :--- | :--- | :--- | :--- |
| **Tier 1: Macro Architecture** | `1 m – 30 m` | Arched steel-mullion windows, curved roof trusses with cross-bracing, recessed alcoves/basins, thick (`>= 0.35 m`) walls, cornices, bevels (`2–6 mm`) | Zero razor-sharp 90° edges; zero single-sided wall planes (prevents GI light leaks). |
| **Tier 2: Mid-Scale Storytelling** | `0.2 m – 2 m` | Practical lanterns with real internal bulbs, hanging bunting/cables, ladders, handrails, furniture, draped cloth (true subdivided/simulated folds — never blocky extruded ribs) | Audit from top-down and oblique angles so nothing clips or floats. |
| **Tier 3: Micro Debris & Organic Scatter** | `1 cm – 20 cm` | Chipped tiles, broken bricks, twigs, fallen leaves, glass shards, bottles, dust piles | Cluster naturally in **corners, step bases, and curbs** — never uniform grid scatter. |

---

## 3. Volumetric Light Transport & Exterior Depth

- **Volumetric God Rays (Cycles):** Enclose the interior/street in a bounded **Principled Volume** domain (`Density = 0.004–0.015`, `Anisotropy = 0.60–0.72`) lit by low-angle directional sun (`12°–22°` elevation) punching through mullioned windows, broken skylights, or tree silhouettes.
- **Exterior Foliage & Reflection Blockers:** Place 3D trees/ivy *outside* windows (for dappled leaf shadows + exterior depth) and physical building blockers *behind* the camera (so glass never reflects an empty void).
- **Color Scripting:** Anchor lighting on a deliberate warm/cool split (e.g., `2800K–4200K` golden raking sun + warm `2400K` practicals against cool `7500K–9500K` shadow bounce).

---

## 4. Cinema Compositor Finishing (Blender Cycles + AgX)

Raw renders still feel digital until passed through physical lens finishing in the Blender Compositor:
1. **Color Management:** `AgX` + `AgX - Medium High Contrast` (or `Punchy`), physically calibrated `EV` exposure (e.g., `-3.0` to `-3.8 EV` for `MULTIPLE_SCATTERING` physical sun/sky).
2. **Optical Glare / Bloom:** `CompositorNodeGlare` (`FOG_GLOW`, high threshold `1.2–2.0`, subtle mix) so sunlit windows, wet specular glints, and filament bulbs bloom organically.
3. **Subtle Lens Imperfections:** Very mild `Lens Distortion` (`Dispersion ~0.004–0.008` for subtle chromatic aberration at frame edges), soft radial **Vignette** (10–15% corner darkening), and fine **Film Grain** (`0.015–0.025` blend) to unify CG surfaces with live-action camera texture.

---

## 5. Real-Time Explorable WebGL / Three.js Architecture (60 FPS Cinema in the Browser)

To build a **live, walkable 60 FPS photorealistic WebGL / Three.js website** (on par with or exceeding *Afterlight · Piscine des Ormes*):

1. **Dual-UV Separation — NEVER Bake Albedo into One Low-Res Atlas for Walkable Interiors:**
   - Baking `COMBINED` (Albedo + GI) for an entire `20 m` building into one `2048×2048` atlas crushes texel density to `~50 px/m` and turns close-ups into blurry PS3 mush.
   - **Always use Dual-UVs (`UV0` + `UV1`):**
     - **`UV0` (`TEXCOORD_0`):** World-scale tiled high-res seamless PBR Albedo + Normal + Roughness (`500+ px/m` razor-sharp even 10 cm from the wall!), plus full-res dedicated UVs for hero murals/signage.
     - **`UV1` (`TEXCOORD_1`):** Non-overlapping atlas holding **pure Cycles 5-Bounce Irradiance Lightmap** (`bake_type='DIFFUSE'`, `use_pass_color=False`, `direct+indirect` lighting ONLY!) plugged into `material.lightMap`.
   - For dynamic props/characters, supplement with a **6-lobe 3D ambient irradiance volume** (`Data3DTexture` / `sampler3D`) + baked contact occlusion.
2. **Packed `.webp` PBR Texture Packets + Hero Murals + Global Weathering:**
   - Pack tiled seamless PBR `.webp` textures into binary packets (or KTX2/WebP atlases) paired with standalone hero murals/graffiti/signage and a world-space **weathering/grime overlay + material glaze LUT** (`glaze` / `stipple`) to eliminate all tiling repetition.
3. **Draw-Call Consolidation (`BatchedMesh`) & Worker-Generated Instanced Debris:**
   - Consolidate static architectural geometry into **`THREE.BatchedMesh`** (`WEBGL_multi_draw`) to minimize CPU draw-call overhead.
   - Generate dense micro-debris (shattered glass, broken tiles, twigs, rain droplets) in a **Web Worker** and render via **`InstancedBufferGeometry`** with **vertex-shader projected-area culling** and distance-sorted `instanceCount` truncation.
4. **Custom 12-Tap Vogel-Disk PCSS Shadows & Raymarched Volumetric God Rays:**
   - Filter sunlight shadow maps (`sampler2DShadow`) with a **12-tap Vogel-disk PCSS** kernel (plus a dedicated secondary shadow map for dynamic practicals/flashlights).
   - Raymarch **volumetric sunbeams** directly against `sampler2DShadow` in custom GLSL using **Interleaved Gradient Noise (IGN)** dithering, Beer-Lambert absorption, and Snell's-law refraction (or lightweight Fresnel light-shaft cones on mobile tiers).
5. **Pre-Pass Planar Mirror Water (`mirrorRT` + `waterClipPlane`, Zero `EffectComposer` Conflict):**
   - Never use stock Three.js `Reflector.onBeforeRender()` inside a DPR-scaled `EffectComposer` + `DepthTexture` pipeline (nested `setRenderTarget` calls corrupt the viewport into a black rectangle).
   - Instead, render a dedicated **pre-pass planar `mirrorRT` (`1024×1024`) BEFORE `composer.render()`** with `renderer.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -WATER_Y)]` so underwater basin geometry never blocks the reflected ceiling/mural, blended with calm capillary micro-ripples (`0.00055` perturbation), Schlick Fresnel, and golden specular glints.
   - Always run **edge-preserving bilateral denoising (`cv2.bilateralFilter`)** on baked Cycles `DIFFUSE` irradiance lightmaps (`lm_*.jpg`) to eliminate shadow fireflies while keeping sunbeam edges razor-sharp.
6. **Custom 16-Bit `HalfFloatType` Post-Processing Pipeline (Replaces Stock `EffectComposer`):**
   - **Temporal Reprojection / TAA:** Radiance-space 4-tap neighborhood AABB clamping + depth-discontinuity rejection (denoises raymarched volumetric shafts and eliminates wet specular shimmer at 60 FPS).
   - **5-Level Mip-Pyramid Bloom** modulated by a **dirty-lens smear map**.
   - **Single-Pass Physical Camera Composite Shader:** Subtle barrel distortion, edge chromatic aberration, directional motion blur, 4-tap adaptive sharpening, auto-exposure metered aperture sun flare + lens ghosts, **ACES Filmic tone mapping** (plus optional WebGPU `rgba16float` Extended HDR blit), film grain, and vignette.
7. **Procedural Web Audio Synth Worker + Acoustic Portals + Multi-Sample Still Capture:**
   - Synthesize ambient beds and surface foley in a **Web Audio / Synth Worker** with room-portal occlusion/reverb attenuation, smooth damped `WASD` + crouch/sprint + collision exploration, and an optional **multi-sample temporal + DoF `Save Still`** mode.


---

<!-- Reference: references/gameplay-characters-audio-perf.md -->

# Characters, Animation, VFX, Physics, Game Feel, Audio & Performance

Deep engineering reference for interactive gameplay systems, living characters, sensory polish, and frame-time discipline.

---

## 1. Animation & Characters

### Rigging, Locomotion & Blending
- **Core Pipeline:** **Skeletal Animation** authored via **Control Rig** and shared across proportions using **Retargeting**.
- **State & Motion Systems:**
  - **State Machines**, **Blend Spaces** (1D/2D speed + direction), and **Animation Blending** with **Additive Animation** (breathing, recoil, hit reactions layered on top).
  - **Motion Matching:** Database-driven pose search for hyper-responsive, natural locomotion without sprawling state machines.
  - **Root Motion** (animation drives capsule velocity for grounded weight) and **Motion Warping** (dynamically adjusting root motion trajectories to align vaults, climbs, and finishers to exact world targets).
- **Procedural & Physical Adaptation:**
  - **IK (Inverse Kinematics)**, **Full-Body IK**, and **Foot IK / Foot Placement** so feet lock cleanly onto uneven stairs and slopes without sliding or floating.
  - **Procedural Animation**, **Secondary Motion** (jiggle, pouches, capes), **Physical Animation** (physics-blended hit reactions), and **Ragdoll** transitions.

### Character Realism (Faces, Hair, Cloth)
- **Facial Performance:** **Facial Animation** driven by **Blend Shapes / Morph Targets** (FACS-based) and joint rigs.
- **Shading Priority (Close-Up Rule):**
  1. **Eye Shading:** Separate sclera/iris geometry, refractive cornea dome, wet tear-line meniscus, caustic iris darkening, and crisp pupil edge contrast.
  2. **Skin Shading:** Dual-lobe specular (oily micro-pore + broad sheen), calibrated **SSS**, melanin/hemoglobin albedo variation, and peach-fuzz grazing sheen.
  3. **Hair / Groom / Strand Hair** & **Cloth Simulation:** Use groom strands or layered anisotropic cards with wind/inertia and real cloth collision hulls.

---

## 2. VFX & Physics

- **Particle & Simulation Systems:**
  - **Particle Systems** and **GPU Particles** (**Niagara-style VFX**) for high-count sparks, rain, embers, and magic.
  - **Flipbook Textures** (6D/normal-lit smoke/fire sheets) with **Soft Particles** (depth-fade against intersecting geometry to eliminate hard quad seams).
  - **Fluid Simulation** and **Smoke / Fire Simulation** (baked VAT/flipbooks or real-time 2D/3D grid sims) plus **Screen-Space Effects** (raindrops on lens, blood/frost vignettes, distortion ripples).
- **Physics & Destruction:**
  - **Rigid Body Physics**, **Soft Body**, and tuned **Vehicle Physics** (suspension springs, tire friction curves, anti-roll bars).
  - **Destruction & Fracture** (pre-fractured Voronoi/chaos chunks), spawned **Debris**, and multi-layered **Impact Effects** (spark burst + dust puff + decal + sound).

---

## 3. Game Feel ("Juice" & Tactile Responsiveness)

Great rendering cannot save stiff controls. Engineer tactile feedback across input, motion, and camera:
- **Input Forgiveness & Responsiveness:**
  - **Coyote Time** (`~80–150 ms` grace window to jump after leaving a ledge).
  - **Input Buffering** (`~100–150 ms` pre-landing/pre-recovery queue so button presses never feel "eaten").
  - **Animation Canceling** (dodge/parry/jump cancel windows out of recovery frames) and **Responsive Controls** (snappy acceleration/deceleration curves).
- **Impact & Kinetic Polish ("Juice"):**
  - **Hit Stop** (brief `30–90 ms` freeze-frame on heavy strikes to convey mass).
  - **Screen Shake** (trauma-based damped rotational + translational shake) and **Haptics / Rumble** (matched to impact frequency and intensity).
  - Classic animation principles in code: **Anticipation**, **Squash & Stretch**, **Follow-Through**, and custom **Easing Curves** (never linear lerp for UI/combat snaps).
- **Camera Ergonomics:** **Camera Lag / Smoothing** (damped follow without nausea) and **Camera Look-Ahead** (biasing framing in the movement/aim direction so the player sees threats early).

---

## 4. Audio

- **3D Spatialization:** **Spatial Audio** with **HRTF** (Head-Related Transfer Function) binaural panning, **Ambisonics** for directional soundfields, and **Doppler Effect** for fast-moving emitters.
- **Acoustic Environment:**
  - **Occlusion / Obstruction** (raycast low-pass filtering and attenuation when walls/doors block line-of-sight).
  - **Reverb Zones** and **Convolution Reverb** (real impulse responses matching room size and materials).
  - **Ambient Soundscapes** (layered room tone, wind, distant beds) and **Footstep Surface Detection** (physical material tag → distinct wood/stone/puddle/gravel foley).
- **Dynamic Systems:** **Procedural Audio** (pitch/filter/synth modulation from velocity or RPM), **Adaptive Music** (vertical stem layers + horizontal bar-synced transitions), and **Dynamic Mixing** (sidechain ducking so dialogue and critical combat cues cut cleanly through explosions).

---

## 5. Performance & GPU Engineering

- **Budgeting & Profiling:** Establish strict **Frame Budgets** (`16.6 ms` @ 60 FPS, `8.3 ms` @ 120 FPS; split across CPU gameplay, render thread, shadow pass, G-buffer/base pass, lighting/GI, translucency, post-FX). Always measure with **GPU Profiling** (RenderDoc, PIX, Unreal Insights, Nsight) before optimizing.
- **Draw & Pipeline Efficiency:**
  - **Draw Call Batching** (instancing, static/dynamic batching, HLODs) and **Bindless Rendering** (descriptor indexing to cut CPU state-change overhead).
  - **Render Graph** (automatic resource aliasing, transient memory reuse, and barrier scheduling) + **Async Compute** (overlapping shadow/SSAO/particle compute with graphics passes).
  - **Shader Caching** & **PSO Precaching** (Pipeline State Object pre-compilation at load time to eliminate mid-gameplay traversal stutter).
- **Fill-Rate & Memory:**
  - **Overdraw Reduction** (depth pre-pass, tight alpha cutouts, limiting stacked translucent particle quads).
  - **Variable Rate Shading (VRS)** (coarser shading rates in motion-blurred/peripheral/low-contrast regions).
  - **Memory Streaming** (mesh/texture/audio streaming pools with hard VRAM caps to avoid PCIe thrashing).


---

<!-- Reference: references/rendering-lighting-materials.md -->

# Rendering, Lighting, Shadows, Reflections, Ray Tracing & Materials

Deep engineering reference for photorealistic offline and real-time rendering pipelines.

---

## 1. Lighting Architecture

### Global Illumination (GI) & Indirect Light
Choose GI strategy based on dynamic time-of-day needs and hardware budget:
- **Baked GI & Lightmaps:** Best for static architecture on constrained hardware. Pair with **Light Probes**, **Irradiance Volumes**, and **Spherical Harmonics (SH) Lighting** so dynamic characters and props inherit multi-bounce indirect light and **color bleeding**.
- **Real-Time GI Systems:**
  - **DDGI (Dynamic Diffuse Global Illumination):** Probe-grid ray-traced irradiance with Chebyshev visibility to prevent light leaking.
  - **Lumen-style Hybrid GI:** Combines Screen-Space GI (**SSGI**), Distance Field / Surface Cache (**Radiance Cache**), and Hardware Ray Tracing fallback.
  - **Surfel GI / Voxel GI (VXGI):** World-space surface elements or voxelized cones for dynamic multi-bounce indirect diffuse.
- **Skylight & Ambient Grounding:** Pair a **Sky Light** with **Skylight Occlusion** and **Bent Normals** (average unoccluded normal direction) so crevices receive directional sky bounce instead of flat ambient wash.
- **Light Leaking Prevention:** Ensure walls have physical thickness (never single-sided planes for enclosed interiors), tighten probe visibility bias, and place **Light Portals** at windows/openings to focus path-tracer and GI sampling through openings.

### Direct, Physical & Motivated Lighting
- **Physical Units & Temperature:** Author lights in real-world units (**Lux** for directional sun/sky, **Lumens** or **Candela** for point/spot/area fixtures) and **Kelvin Color Temperature** (e.g., `2700K` warm tungsten practicals, `5600K–6500K` daylight, `8000K+` overcast shade).
- **Light Types & Shaping:**
  - **Physical Sun & Sky** + **Directional Light** for **Time-of-Day Lighting**.
  - **IBL (Image-Based Lighting) / HDRI Environment Lighting** for realistic ambient speculars.
  - **Point, Spot, Rect, and Area Lights** — use **LTC (Linearly Transformed Cosines) Area Lights** in real-time for accurate glossy specular highlights from rectangular/tube fixtures.
  - **IES Light Profiles** for real photometric bulb/fixture falloff patterns; **Light Functions / Gobos / Cookies** for dappled foliage, blinds, or projector patterns.
- **Cinematography & Practicality:**
  - Use **Motivated Lighting** (every light has a visible or implied source) and **Practical Lights** (lamps, lanterns, signage with real internal bulbs rather than flat **Emissive Lighting** panels).
  - Shape hero subjects with **Three-Point Lighting** (Key, **Bounce Card / Fill Light**, and **Rim Light**) for clear silhouette separation.
- **Many-Light Real-Time Pipelines:** Use **Clustered Forward / Deferred Lighting** or **Tiled Lighting** for hundreds of lights; scale to thousands of shadow-casting dynamic lights with **Many-Light Sampling**, **ReSTIR** (Reservoir-based Spatio-Temporal Importance Resampling), and **MegaLights-style Stochastic Lighting**.

---

## 2. Shadows & Occlusion

### Shadow Techniques
- **Cascaded Shadow Maps (CSM):** Partition view frustum by depth for directional sun shadows; always enable **Cascade Blending** to hide cascade seam pops.
- **Virtual Shadow Maps (VSM):** High-resolution paged shadow maps for crisp filmic detail across large scenes without manual cascade tuning.
- **Softening & Accuracy:**
  - **PCF Soft Shadows** (Percentage-Closer Filtering) for baseline smooth penumbrae.
  - **PCSS (Percentage-Closer Soft Shadows)** for physically plausible contact hardening (sharp near occluder, soft further away).
  - **Contact Shadows / Screen-Space Shadows:** Essential to eliminate "floating" props, feet, and foliage blades that slip under shadow-map bias.
  - **Distance Field Shadows** for far-field soft shadows and **Capsule Shadows** for cheap soft character grounding.
  - **Ray-Traced Shadows** for exact area-light penumbrae; **Cloud Shadows** projected across landscapes for macro value contrast.
- **Artifact Control:** Tune **Shadow Bias** and **Slope Bias** carefully — too low causes shadow acne; too high causes Peter Panning (detached shadows).

### Ambient & Specular Occlusion
- **Screen-Space AO:** **SSAO** (fast baseline), **HBAO+** (horizon-based), **GTAO** (Ground Truth Ambient Occlusion — preferred modern real-time standard).
- **World/Ray-Traced AO:** **RTAO** (Ray-Traced AO), **Distance Field AO (DFAO)**, and **Baked AO** maps for permanent architectural crevices.
- **Micro & Specular Grounding:** Combine **Specular Occlusion** (preventing bright IBL sky reflections inside dark cavities), **Micro-Shadowing** (cavity/normal-derived micro-occlusion), and **Horizon-Based Occlusion**.

---

## 3. Reflections

- **Reflection Hierarchy (Real-Time):**
  1. **Screen-Space Reflections (SSR):** Use **Hi-Z SSR** (hierarchical depth buffer ray-marching) and **Stochastic SSR** (roughness-aware multi-ray/temporal filtering) for accurate on-screen contact reflections.
  2. **Fallback Probes:** **Reflection Probes / Reflection Captures** using **Box-Projected / Parallax-Corrected Cubemaps** for enclosed rooms so reflections stay spatially aligned to walls and floors.
  3. **Planar Reflections:** Exact mirror reflections for flat hero water or polished floors (costly; reserve for focal planes).
  4. **Ray-Traced Reflections & Hybrid Reflections (SSR + RT Fallback):** Use SSR where depth data exists and fall back to hardware RT for off-screen reflections (critical for windows and glossy streets).
- **Physical Optics:**
  - Enforce **Fresnel** reflectance (grazing angles reflect more strongly than head-on angles) and energy-conserving **Glossy Reflections**.
  - Apply **Specular Anti-Aliasing** (roughness variance filtering from normal maps) to stop sub-pixel **Specular Highlights** from shimmering/sparkling in motion.

---

## 4. Ray Tracing & Path Tracing

- **Acceleration Structures:** **Hardware Ray Tracing** (and **Ray Queries / Inline Ray Tracing** inside compute/pixel shaders) traverses a two-level **BVH (Bounding Volume Hierarchy)**: **TLAS** (Top-Level Acceleration Structure for instances) pointing to **BLAS** (Bottom-Level Acceleration Structures for mesh geometry).
- **RT Effects:** **RT Global Illumination (RTGI)**, **RT Reflections**, **RT Shadows**, **RT Translucency**, and **RT Caustics**.
- **Path Tracing & Sampling:** Offline (Cycles) and high-end real-time **Path Tracing** rely on **Importance Sampling** (BRDF + light sampling) and **Blue Noise Sampling** (distributing error into high-frequency visually pleasant noise rather than clumpy white noise).
- **Denoising:** Reconstruct clean frames from low samples-per-pixel using **SVGF (Spatiotemporal Variance-Guided Filtering) / Temporal Denoisers** or **NRD-style Denoising** (NVIDIA Real-Time Denoisers) driven by motion vectors, normals, and depth.

---

## 5. Materials & Surfaces (PBR & Realism)

### Core PBR Metallic/Roughness Workflow
- **Maps:** **Albedo / Base Color** (no baked lighting; keep dielectric diffuse within `~0.03–0.85` linear reflectance), **Metallic** (binary `0` or `1` except at wear transitions), **Roughness Maps** (the #1 driver of realism — never a flat scalar), **Normal Maps** + tiled **Detail Normal Maps**, and **Height Maps**.
- **BRDF Model:** **GGX / Microfacet BRDF** with **Multi-Scatter Energy Compensation** so rough metals and dielectrics do not artificially darken.

### Relief, Mapping & Blending
- **Depth Illusion:** **Parallax Occlusion Mapping (POM)** for bricks/cobbles/cracks without extra vertices; true **Displacement**, **Tessellation**, and **Micro-Displacement** for hero silhouettes.
- **Projection & Layering:** **Triplanar Mapping** to eliminate UV stretching on cliffs/rocks; **Layered Materials** and **Material Blending** driven by **Vertex Color Blending** and **Height-Based Blending** (e.g., sand or mud filling grooves between cobblestones first).
- **Specialized Shading Models:**
  - **Clear Coat:** Automotive paint, varnished wood, lacquered metal, wet coatings.
  - **Anisotropy:** Brushed metal, silk, vinyl records, hair highlights.
  - **Sheen:** Velvet, microfiber, peach fuzz, dusty cloth grazing scatter.
  - **Thin-Film Iridescence:** Soap bubbles, oil slicks, beetle shells, coated optics.
  - **Subsurface Scattering (SSS) / Screen-Space SSS (SSSSS):** Skin, wax, marble, jade, fruit.
  - **Translucency, Transmission & Two-Sided Foliage Shading:** Frosted glass, refractive liquids, thin backlit leaves/paper.

### Anti-Tiling, Modularity & Lived-In Weathering
- **Production Texturing:** Combine **Texture Atlases**, **Trim Sheets** (reusable bevels/mouldings/bolts), **Tileable Textures**, and **Detail Textures**.
- **Breaking Repetition:** Apply **Texture Bombing / Anti-Tiling**, **Stochastic Texturing** (hex-tiling / histogram-preserving blends), and **Procedural Materials** so large surfaces never show repeating grids.
- **Environmental Grounding & Storytelling:**
  - Layer **Decals** (**Deferred Decals** for grime/cracks/manholes; **Mesh Decals** for crisp trim/bolts/wear strips).
  - Drive **Wear & Tear / Edge Wear**, **Weathering**, and **Grime / Dirt Masks** via **Curvature Maps** and AO masks.
  - Add dynamic environmental states: **Wetness / Rain Puddles** (darkened porous albedo + dropped roughness + flattened normals), **Snow Accumulation** (world-up normal masks), and **Moss / Age Layers** in damp shaded crevices.


---

<!-- Reference: references/worlds-environments-postfx.md -->

# Geometry, Atmosphere, Water, Foliage, Camera, Anti-Aliasing & World Building

Deep engineering reference for environments, optical presentation, and large-scale world construction.

---

## 1. Geometry & Detail

### Scalable Geometry Pipelines
- **LOD & HLOD:** Author clean **Level of Detail (LOD)** chains and **Hierarchical LOD (HLOD)** proxies that merge distant buildings/clusters into single draw calls.
- **Virtual Geometry (Nanite-style):** Stream and rasterize **Meshlets / Cluster Culling** via **GPU-Driven Rendering** and **Indirect Draw** pipelines so silhouette fidelity scales seamlessly with screen pixel density.
- **Instancing & Distant Proxies:** Batch repeated props with **Instancing** and **Hierarchical Instanced Meshes (HISM)**. Replace ultra-distant trees/props with **Billboards**, **Impostors**, or **Octahedral Impostors** (multi-angle baked sprites with parallax normal blending).
- **Visibility Culling:** Layer **Frustum Culling**, **Distance Culling**, and **Occlusion Culling** (including **Hi-Z Occlusion** on the GPU) to avoid shading unseen triangles.

### Modeling Craft & Asset Architecture
- **Silhouette & Edge Craft:** Real-world objects rarely have razor-sharp 90° edges. Use **Bevel / Chamfer Edges** paired with **Weighted Normals** (face-area weighted vertex normals) and clean **Smoothing Groups** to catch realistic specular edge highlights without high-poly subdivision. Prioritize **Silhouette Detail** over interior flat-face polycount.
- **Modularity & Streaming:** Build environments from **Modular Assets** and **Kitbashing** libraries; optimize topology with controlled **Mesh Simplification**.
- **Texture Memory & Streaming:** Rely on **Mipmapping**, **Texture Streaming**, **Virtual Texturing**, and **Runtime Virtual Texturing (RVT)** (ideal for blending props seamlessly into terrain).

---

## 2. Atmosphere & Sky

- **Physical Sky Atmosphere:** Simulate **Rayleigh Scattering** (blue sky / warm sunsets from air molecules) and **Mie Scattering** (bright solar halo / hazy forward scatter from aerosols) to drive natural **Aerial Perspective** (distant hills shifting toward sky color and lower contrast).
- **Fog & Volumetrics:**
  - **Height Fog / Exponential Height Fog** for cheap depth separation in valleys and streets.
  - **Volumetric Fog / Froxel Fog** (frustum-aligned voxel grids) to capture localized light scattering, **God Rays / Light Shafts / Crepuscular Rays**, and **Dust / Haze**.
- **Clouds, Night & Weather:**
  - **Volumetric Clouds** casting dynamic **Cloud Shadows** across terrain; fallback **Sky Dome** with **Star Field / Night Sky** and calibrated **Moonlight** for nocturnal scenes.
  - **Weather Systems** driving **Rain / Snow Particles**, global **Wind Systems**, and localized **Heat Shimmer** (screen-space UV refraction above fires/hot asphalt).

---

## 3. Water

- **Wave Simulation:** Use **Gerstner Waves** for stylized/medium oceans with trochoidal crests, or **FFT Ocean** (Fast Fourier Transform spectral synthesis) for photorealistic open seas. Drive rivers and streams with **Flow Maps** and localized **Ripples**.
- **Optical Properties:**
  - **Depth-Based Water Color** (Beer-Lambert absorption: shallow turquoise → deep navy/murky green).
  - **Refraction** (screen-space distortion scaled by water depth) + **Water Caustics** projected onto submerged geometry + **Underwater Fog** when submerged.
  - **Water Reflections** (Fresnel-blended planar/RT/SSR reflections), **Foam** (depth-intersection masks + wave crest masks), **Shoreline Waves**, and darkened glossy **Wet Surfaces** along the waterline.

---

## 4. Foliage & Nature

- **Wind & Motion:** Animate leaves and branches with **Foliage Wind Animation** — cheap **Vertex Wind** for grass/shrubs and **Pivot Painter** (hierarchical pivot textures) for realistic multi-level trunk/branch/twig bending.
- **Grass & Ground Cover:** Scatter **Grass Instancing** with player/vehicle **Grass Interaction** (bend trails), **Ground Cover**, and **Rocks & Debris Scattering** governed by **Procedural Scattering** and **Biome Rules**.
- **Shading & Transitions:**
  - Enable **Foliage Translucency** and **Leaf Backlighting** (view-dependent subsurface transmission) so canopies glow warmly against the sun instead of turning muddy dark green.
  - Use **Alpha-to-Coverage** (with MSAA) or clean alpha-tested masked cards to avoid sorting artifacts, **Dithered LOD Transitions** to eliminate popping, and **Tree Impostors** at horizon distances.
- **Terrain Integration:** Author multi-material **Landscape Layers** and use **Terrain Blending** (RVT or depth-fade) so rocks, roots, and trunks sit naturally in dirt instead of showing hard intersection lines.

---

## 5. Post-Processing & Physical Camera

### Tone Mapping & Exposure
- Render in linear **HDR Rendering** space before applying photographic **Tone Mapping**:
  - **AgX** (preferred for Blender/modern filmic looks — preserves hue and natural desaturation in bright highlights without neon clipping).
  - **ACES** / **Filmic Tone Curve** (industry standard for Unreal/real-time games).
- **Exposure Control:** Drive exposure physically via **EV100 Exposure**, **Auto-Exposure / Eye Adaptation** (clamped min/max so dark rooms don't turn gray), and **Local Exposure** (shadow/highlight recovery without crushing midtones).
- **Look & Color:** Finish with **Color Grading**, **LUTs** (Look-Up Tables), and calibrated **White Balance**.

### Optical & Camera Realism
- **Physical / Cine Camera:** Set real **Focal Length / Sensor Size** (e.g., `35 mm` wide establishing, `50–52 mm` natural eye, `85–112 mm` compressed portrait), **Aperture (f-stop)**, **Shutter Speed**, and **ISO**.
- **Lens Artifacts (Subtle, Never Overdone):**
  - **Depth of Field (DoF)** with physically shaped **Bokeh**.
  - **Bloom** (calibrated high threshold so only true emissives/speculars glow), **Lens Flare**, and **Anamorphic Flare**.
  - **Motion Blur** and **Per-Object Motion Blur** (tied to shutter angle, e.g. 180°).
  - Restraint-first finishing: subtle **Vignette**, **Film Grain**, **Chromatic Aberration**, **Lens Distortion**, **Sharpening**, and motivated **Camera Shake**.

---

## 6. Anti-Aliasing & Upscaling

- **Spatial AA:** **MSAA** (clean geometry edges, high cost in deferred), **FXAA** (fast, blurs detail), **SMAA** (better edge detection without temporal ghosting).
- **Temporal AA & Super Resolution:**
  - **TAA (Temporal Anti-Aliasing)** and **TSR (Temporal Super Resolution)** combine sub-pixel camera **Jitter**, per-pixel **Motion Vectors**, and **Temporal Reprojection** (with neighborhood clamping to fight ghosting).
  - Hardware/AI Upscalers: **DLSS**, **FSR**, **XeSS**, paired with **Dynamic Resolution** scaling and optional **Frame Generation** (watch input latency).

---

## 7. World Building & Visual Composition

- **Large-World Architecture:** Organize open worlds with **World Partition / Streaming** (**Open World Streaming**), **Data Layers** (state swaps like intact vs. destroyed or day vs. night), and **Level Instances**.
- **Authoring Tools:** Combine **Landscape Sculpting**, **Spline Tools** (rivers, fences, power lines), **Road Generation**, and **Procedural Content Generation (PCG)** for scalable biome/urban assembly.
- **Art Direction & Readability:**
  - **Set Dressing & Environmental Storytelling:** Arrange **Clutter / Props** to imply recent human activity and functional purpose.
  - **Composition:** Guide the player's eye using **Leading Lines**, clear **Value Hierarchy** (dark/mid/light separation so focal areas pop in grayscale), **Color Scripting** across zones/acts, crisp **Silhouette Readability**, and consistent **Scale Reference** (doors, stairs, vehicles, furniture).
