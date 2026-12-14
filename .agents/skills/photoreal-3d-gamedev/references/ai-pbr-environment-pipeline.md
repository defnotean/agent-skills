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
