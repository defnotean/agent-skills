---
name: concept-to-3d-walkthrough
description: >-
  End-to-end engineering runbook for turning AI-generated architectural or spatial concept art
  into photorealistic, walkable 3D experiences (Three.js 60 FPS web walkthroughs AND 1:1
  Cycles-baked PBR Roblox Studio environments) using 16-bit Depth Anything V2 depth-mesh
  projection, Blender 5.1 Cycles path-traced GI + Normal/ORM baking to GLB, and Open Cloud /
  WebGL integration. Use when building walkable 3D worlds from concept art, matching real-time
  shading and proportions 1:1 to a hero render, optimizing traversability clearances, or debugging
  z-fighting, black baked metals, roof-spawn bugs, or invisible doorway collisions.
---

# Concept Art to Walkable 3D Walkthrough

Turn static architectural or spatial concept art into interactive 3D walkthroughs (WebGL and Roblox Studio) without losing global illumination, material subtlety, traversability clearance, or `1:1` architectural framing.

---

## 1. Architecture Selection Matrix

Real-time WebGL and Roblox shaders alone cannot path-trace multi-bounce Global Illumination (GI) cleanly. Choose the right pipeline upfront:

| Mode | Visual Fidelity | Movement Freedom | When to Use |
| :--- | :--- | :--- | :--- |
| **1:1 Depth-Projected Viewpoints (Three.js)** | **100% pixel-identical** at every resting node | Smooth local parallax + `WASD` + 3D depth-warp transitions between 5–8 viewpoints | Hero pixels, foliage detail, and exact concept lighting must remain untouched |
| **Cycles-Baked GI `.glb` + Mirror Water (Three.js)** | **90–96% photoreal** (true 8-bounce GI + `AgX` tone mapping) | **100% unconstrained 360° Free-Roam + Free Fly** | Full browser exploration around every column, gallery, and pool at 60 FPS |
| **Dual-Mode Hybrid (`Tab`, Three.js)** | Best of both worlds | Both modes sharing **one** `WebGLRenderer` | Showcase both `1:1` concept perception passes and full 3D exploration |
| **1:1 Cycles GI + Normal/ORM `.glb` (Roblox Studio)** | **High-craft PBR** (`1024×1024` per-zone `SurfaceAppearance` + live `Neon`/`Glass`/Lights) | **Full avatar traversal** (`>= 8`-stud aisles/stairs, `<= 0.75`-stud step risers, multi-room `[E]` doors) | Production-quality indoor rooms faithful `1:1` to concept renders |
| **Top-Down Master Map + Dual Depth `.glb` (Large Outdoor Worlds)** | **90° Orthographic `1:1` Layout + Pre-Tinted Seamless PBR** (`<= 18k` tris/mesh, shared `MoorOriginAnchor`) | **Multi-tier terrain + looping routes** (pilings in basins, `68°` open gates, cove carving) | Multi-landmark `480×270+`-stud story worlds built landmark-by-landmark |

> [!IMPORTANT]
> Never instantiate two `WebGLRenderer` instances on the same `<canvas>`. Pass one shared `WebGLRenderer` to both engines and toggle `setActive(true/false)` so switching modes never leaks WebGL contexts.

---

## 2. Stage 1 — Consistent Concept & PBR Asset Extraction

1. **Anchor Every Companion Viewpoint:** When generating secondary viewpoints (`bridge`, `oculus`, `west_gallery`, `east_gallery`, `north_alcove`), pass the hero concept image as a visual reference so grids, stone joints, and lighting stay consistent.
2. **Large Outdoor Maps Start Top-Down:** Never block out multi-landmark outdoor maps from eye-level art alone. Generate a **90° orthographic Master Story Map** (`u, v` grid in `WORLD_W × WORLD_H` studs), detrend its `Depth Anything V2` map via 2D least-squares plane fit for terrain relief, carve localized shoreline coves before placing docks/wheels, and concept + depth-probe **each landmark sequentially**.
2. **Orthographic Seamless Textures:** Generate flat `1:1` shadowless orthographic textures (`oak_parquet_albedo`, `bookshelf_books_albedo`, `stone_plaster_albedo`, `carpet_runner_albedo`). Never run `np.roll(w // 2)` cross-blending on grid-aligned panels or tiles — it doubles joints across the center. Always pad with `np.pad(..., mode="wrap")` before `cv2.GaussianBlur`/`Sobel` rather than OpenCV `BORDER_WRAP`.
3. **Subtle Architectural Bump:** Architectural plaster/concrete is silky matte (`Bump Strength = 0.08–0.12` in Blender), not noisy stucco. Keep macro variation subtle (`Noise` multiplied at `0.15–0.35`).
4. **Halo-Free Alpha Foliage:** Generate botanical clusters centered on flat `#000000` black, convert luminance `< 14..38` to alpha, un-premultiply edge fringe RGB (`rgb / max(alpha, 0.25)`), and render with `alphaTest: 0.45` (`DoubleSide`).
5. **Rectify Gallery Artworks:** Overlay a 100 px coordinate grid on gallery concept views and extract framed works cleanly via `cv2.getPerspectiveTransform`.

---

## 3. Stage 2 — Watertight Geometry, Zero Z-Fighting & Playable Clearances

Audit every coordinate before baking or exporting:

- **Strictly Abutting Slabs:** Floor pieces must meet edge-to-edge without overlapping coplanar faces. Offset thin rugs/runners cleanly above floor slabs (`+0.03` studs) and keep `ShaderNodeMapping.Scale = (1.0, 1.0, 1.0)` when using custom planar `[0..1]` UVs.
- **Single-Pass Mirror Water (Zero Z-Fighting, Three.js):** Never stack a translucent ripple overlay mesh above a `Reflector`. Inject ripples, Fresnel depth darkening, and golden glints directly into `Reflector` via `options.shader` (`RIPPLE_REFLECTOR_SHADER`).
- **Complete Grounding & Envelope Sealing Audit:**
  1. Every pier, plinth, and column must sit 100% *inside* its supporting floor slab (never overhanging over water or edges).
  2. Submerged planters and floor edges must extend all the way down to the basin floor.
  3. Upper gallery slabs and ceiling eaves must overlap cleanly into perimeter walls with full-width gable seals (`0` sky leaks or hairline wall slits).
  4. Staircases need `<= 0.75`-stud risers, `>= 1.4`-stud treads, solid under-stair bases down to floor level (`0` wedge traps), and `>= 10`-stud headroom all the way up.
  5. Keep `>= 16`-stud central aisles and `>= 7.5`-stud bypass aisles around tables/chairs so avatars never snag.
  6. Never cap hollow enclosures (braziers, fountains, belltowers) with solid cylinders, derive cliff foundation pier heights from `(deep_base + target_top) * 0.5` so finials stay grounded, strip volume mist boxes before `.glb` export, and snap multi-bundle Roblox imports with a shared `(0, 0, 0)` `MoorOriginAnchor` cube.

---

## 4. Stage 3 — Color Management, Metallic Baking & Lighting Discipline

Double-tonemapping washes out contrast, while uncalibrated dark albedo + real-time shadows crushes interiors:

- **Three.js 1:1 Depth Viewpoints:** Set `renderer.toneMapping = THREE.NoToneMapping` and `renderer.outputColorSpace = THREE.SRGBColorSpace`.
- **Three.js Cycles-Baked `.glb`:** Export materials using unlit `ShaderNodeBackground` -> `KHR_materials_unlit` and keep `renderer.toneMapping = THREE.NoToneMapping`, `anisotropy = min(maxAniso, 8)`.
- **Roblox Studio Cycles-Baked `.glb` (`SurfaceAppearance`):** Keep `Principled BSDF` PBR outputs (`Color GI + Normal + ORM`), split dense detail (like library bookshelves) into dedicated `1024×1024` zones, clamp `Metallic -> 0.0` during `COMBINED` GI baking (so metals don't bake pure black) before restoring for `ORM`, and add soft perimeter bounce lights + `+0.8..1.05 EV` AgX lift so Roblox's real-time ShadowMap never turns bookshelves into black silhouettes.

---

## 5. Stage 4 — Locomotion, Spawning & Collision Rules

- **Never Shrink Disjoint Room Rectangles (Three.js):** Testing `inside(rect_shrunk_by_r)` on abutting floor rectangles creates `2 * r` invisible walls across doorway seams. Enforce outer enclosure bounds + real solid obstacle AABBs instead, plus a Free Fly toggle (`F`).
- **Roblox Enclosed Interior Spawning & Camera:** Enclosed `PreciseConvexDecomposition` ceiling meshes cause `SpawnLocation` to push characters onto the roof — always pair indoor spaces with a `ServerScriptService` `CharacterAdded` inside-room `PivotTo` placement guard and `StarterPlayer.DevCameraOcclusionMode = Invisicam` (`CameraMinZoomDistance = 5.5`).

---

## 6. Stage 5 — Mandatory Visual & Spatial Verification Gates

1. **Blender Pre-Bake / Top-Down Overlay Gate:** Render `1280×720` or `1344×756` Cycles verification frames (hero angle + orthographic `90°` top-down) and inspect **both** side-by-side eye-level frames and a `50/50 + Canny cyan reference edge` top-down overlay after every landmark before advancing or baking. Fix any sky eaves leaks, floating rafters/finials, rotated footprints, Voronoi rock facets, or dark alcoves immediately.
2. **Post-Bake Render Gate:** Render `baked_verify.png` under simulated target ambient light to confirm no black baked metals or crushed book/masonry zones.
3. **Browser / Studio Runtime Gate:**
   - WebGL: Verify `0` console/WebGL/network errors and unobstructed viewport HUD.
   - Roblox Studio: Run a live `Workspace:Raycast` traversability sweep across aisles, table bypasses, staircases, and upper galleries, and confirm `<= 19 MB` per `.glb` asset bundle before Open Cloud upload.

---

## Detailed References

- **Blender 5.1+ Cycles GPU Baking, AgX `save_render()`, and Single-Pass Rippled `Reflector` (Three.js):** [blender-cycles-baking.md](./references/blender-cycles-baking.md)
- **Depth Anything V2 ONNX 16-Bit Packing, Inverse-Disparity Shaders & Pixel-Exact Normals:** [depth-projection-shaders.md](./references/depth-projection-shaders.md)
- **90° Top-Down Master Map, Detrended Heightfields & Dual-Depth Landmark Workflow:** [topdown-master-map-workflow.md](./references/topdown-master-map-workflow.md)
- **Roblox Studio 1:1 Cycles PBR, Stud Export, ORM Packing, Open Cloud & Traversability:** [roblox-studio-pbr-pipeline.md](./references/roblox-studio-pbr-pipeline.md)
