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


---

<!-- Reference: references/blender-cycles-baking.md -->

# Blender Cycles GI Baking & Three.js GLB Pipeline

Verified procedures and gotchas for **Blender 5.1+ Cycles GPU (`CUDA` + `OPENIMAGEDENOISE`)** baking on 4 GB VRAM GPUs (`GTX 1650`) and loading into Three.js.

---

## 1. Blender 5.1 API Differences (Verified)

- **Physical Sky Type:** `ShaderNodeTexSky.sky_type` uses `'MULTIPLE_SCATTERING'` or `'SINGLE_SCATTERING'` (`'NISHITA'` was removed).
- **Active Render UV Layer:** Set `uv_bake.active_render = True` on the `MeshUVLoopLayer` object itself (`me.uv_layers.active_render` throws `AttributeError`).
- **Foliage Transparency Bounces:** Stacked alpha-cutout leaf cards turn black if `transparent_max_bounces` is at default `8`. Set `scene.cycles.transparent_max_bounces = 32`.
- **AgX Color Management:** `scene.view_settings.view_transform = 'AgX'`, `look = 'AgX - Medium High Contrast'`, and calibrate `exposure` (typically `-2.15` for `MULTIPLE_SCATTERING` sky at `sun_intensity = 1.15`).

---

## 2. Preserving Tile UVs While Baking to a Non-Overlapping Atlas

If you switch the active UV map to `UV_Bake` before calling `bpy.ops.object.bake(type='COMBINED')`, all source `ShaderNodeTexImage` nodes will mistakenly read `UV_Bake` instead of your tiled `UVMap`.

**Required Pre-Bake Step:**
1. Create `"UV_Bake"` (`bpy.ops.uv.smart_project(angle_limit=radians(66), island_margin=0.004, scale_to_bounds=True)`).
2. In every material slot on the merged object, insert a `ShaderNodeUVMap` node with `uv_map = "UVMap"` and link it into the `Vector` input of every existing `ShaderNodeTexImage`.
3. Add a separate temporary `ShaderNodeTexImage` (`name = "__BAKE_TARGET__"`) pointing to your float bake `Image`, and set `nt.nodes.active = bnode`.
4. Set `me.uv_layers.active = uv_bake` and `uv_bake.active_render = True`, then run `bpy.ops.object.bake(type="COMBINED")`.

---

## 3. Baking AgX Tone Mapping Into JPEG Atlases (`save_render`)

`Image.save()` writes raw linear values (which look washed out or blown out in sRGB). Always write the baked float buffer using `Image.save_render()`, which applies `scene.view_settings` (`AgX` + `exposure`):

```python
scene.render.image_settings.file_format = "JPEG"
scene.render.image_settings.quality = 92
bake_img.save_render(filepath=str(out_jpg_path))
```

Then delete `"UVMap"` (leaving only `"UV_Bake"` as `TEXCOORD_0`), and replace the object's materials with a single unlit node graph (`ShaderNodeTexImage` -> `ShaderNodeBackground` -> `ShaderNodeOutputMaterial`), which exports cleanly as `KHR_materials_unlit`.

---

## 4. 4 GB VRAM Bake Budget

- `4096×4096` @ `64` samples on a 4 GB GTX 1650 can stall or exceed memory.
- **Recommended Safe Budget:** `2048×2048` @ `40` samples (`use_adaptive_sampling = True`, `adaptive_threshold = 0.025`, `OPENIMAGEDENOISE`) for major architectural atlases, and `1024×1024` @ `32` samples for bark/props (~2.5 minutes total bake time).
- Render `2048×1024` `pavilion_sky.jpg` (meshes hidden) and `1024×512` `pavilion_env.jpg` (at sculpture center, meshes visible) using an `EQUIRECTANGULAR` panoramic camera (`cam.data.type = 'PANO'`).

---

## 5. Exact Blender → Three.js Coordinate & Camera Mapping

When exporting glTF with `export_yup=True`:

$$\text{Three.js }(X, Y, Z) = \text{Blender }(X, Z, -Y)$$

- Blender `Y_bl ∈ [a, b]` becomes Three.js `Z ∈ [-b, -a]`.
- Blender camera at `(0, 0, 1.65)` looking `+Y` maps to Three.js `(0, 1.65, 0)` looking `-Z` (`yaw = 0`).
- **Exact Vertical FOV Match:** For Blender `lens = 24 mm` on `sensor_width = 36 mm` in a `16:9` viewport (`sensor_height = 20.25 mm`):
  $$\text{FOV}_y = 2 \arctan\!\left(\frac{20.25}{2 \times 24}\right) \approx 45.75^\circ$$

---

## 6. Single-Pass Rippled Fresnel `Reflector` Shader

Pass a custom `shader` object into `new Reflector(geo, { shader: RIPPLE_REFLECTOR_SHADER, textureWidth: 1024, textureHeight: 1024, clipBias: 0.003 })` instead of placing a second water plane above it:

- Perturb `projUv.xy += waveGrad * 0.012 * uRippleStrength * projUv.w` before `texture2DProj(tDiffuse, projUv)`.
- Mix `deepPool` (`vec3(0.022, 0.026, 0.030)`) with `refl * color` using Schlick Fresnel `mix(0.28, 0.90, pow(1.0 - max(viewDir.y, 0.0), 2.4))`.
- Include `#include <colorspace_fragment>` at the end so sRGB output matches the baked stone edges seamlessly.


---

<!-- Reference: references/depth-projection-shaders.md -->

# Depth Anything V2 16-Bit Depth-Mesh Walkthroughs

Technical specification for turning 16:9 concept views into pixel-exact `1:1` walkable 3D frustum meshes using `onnx-community/depth-anything-v2-small` and Three.js custom shaders.

---

## 1. ONNX Preprocessing & 16-Bit RGB Depth Packing

Browser `<canvas>` / `ImageData` and standard 8-bit grayscale textures quantize depth to 256 steps, causing visible stair-stepping on travertine floors and long gallery corridors. Pack **16-bit normalized disparity** into lossless RGB PNG (`R` high byte, `G` low byte, `B` Sobel edge gradient):

1. **ONNX Input Dimensions:** Resize `16:9` input to `924 × 518` (`66×14` by `37×14`, exact `16:9` multiple of `14` for DINOv2 ViT) using `cv2.INTER_CUBIC`.
2. **ImageNet Normalization:** Scale `[0, 1]`, subtract `[0.485, 0.456, 0.406]`, divide by `[0.229, 0.224, 0.225]`, transpose to `NCHW` `[1, 3, 518, 924]` `float32`.
3. **Robust Normalization & Smoothing:**
   - Normalize disparity between `1.5` and `99.5` percentiles, resize back to native resolution (`1344×756`).
   - Apply edge-preserving `cv2.bilateralFilter(disp, d=9, sigmaColor=0.04, sigmaSpace=9)` so planar concrete walls and stone floors stay flat while column silhouettes remain sharp.
4. **16-Bit Pack:**
   - `val16 = np.clip(np.round(disp * 65535.0), 0, 65535).astype(np.uint16)`
   - `R = (val16 >> 8)`, `G = (val16 & 0xFF)`, `B = normalized Sobel gradient`.
   - Load in Three.js with `depthTex.colorSpace = THREE.NoColorSpace`, `generateMipmaps = false`, `LinearFilter` (or `NearestFilter` for pure precision), `ClampToEdgeWrapping`.

---

## 2. Inverse-Perspective Frustum Reprojection Shader

Subdivide a `PlaneGeometry(2, 2, 256, 144)` (`37,265` vertices). In the vertex shader:

```glsl
float disp = dSample.r + dSample.g / 255.0;
float shapedDisp = clamp(mix(0.45, disp, uDepthStrength), 0.005, 0.995);
float invZ = mix(1.0 / uFarZ, 1.0 / uNearZ, shapedDisp);
float z = 1.0 / invZ;

float tanHalfY = tan(uCaptureFovRad * 0.5);
float tanHalfX = tanHalfY * uAspect;
vec2 ndc = uv * 2.0 - 1.0;

vec3 pos = vec3(ndc.x * tanHalfX * z, ndc.y * tanHalfY * z, -z);
```

- **Why Inverse Disparity (`1 / z`):** Depth Anything V2 predicts relative inverse depth. Interpolating `1 / z` linearly keeps straight perspective lines (corridor edges, bridges, beams) straight in 3D space.
- **Resting 1:1 Guarantee:** At camera pose `(0, 0, 0)`, every vertex reprojects onto its exact source UV. Use a slightly narrower `displayFov` (`50.5°` vs `captureFov = 54°`) for natural overscan so walking/parallax never exposes black frame edges.

---

## 3. Pixel-Exact 3D Surface Normals (Avoid Quad Faceting)

Using `normalize(cross(dFdx(vViewPos), dFdy(vViewPos)))` in the fragment shader produces blocky `256×144` quad facets because `vViewPos` varies piecewise-linearly across triangles. Instead, reconstruct neighbor 3D positions directly from `uDepthTex` inside the fragment shader:

```glsl
vec2 eps = vec2(1.0 / 1344.0, 1.0 / 756.0) * 1.5;
vec3 pC = reconstructPos(vUv);
vec3 pR = reconstructPos(vUv + vec2(eps.x, 0.0));
vec3 pU = reconstructPos(vUv + vec2(0.0, eps.y));
vec3 n = normalize(cross(pR - pC, pU - pC));
outColor = n * 0.5 + 0.5;
```

---

## 4. CPU Depth Probing & 3D Waypoint Placement

Keep an offscreen `<canvas>` of `depthTex` (`willReadFrequently: true`) to:
- Display real-time metric distance (`m`) under the cursor.
- Sample `(u, v)` floor points at scene activation to place interactive 3D brass waypoint rings directly on the floor (`worldPos.z += 0.16` toward camera to avoid z-fighting).
- Drive 3D depth-warp transitions: translate outgoing mesh `-travelDir` (`opacity: 1 -> 0`) while gliding incoming mesh from `+travelDir` into `(0, 0, 0)` (`opacity: 0 -> 1`).


---

<!-- Reference: references/roblox-studio-pbr-pipeline.md -->

# Blender 5.1 Cycles GI → Roblox Studio 3D Pipeline

End-to-end engineering rules for turning AI concept art and 16-bit depth calibration into traversable, Cycles-baked `1:1` **Roblox Studio** environments (`MeshPart` + `SurfaceAppearance` PBR) without washed-out shadows, black metals, clipping stairs, or upload failures.

---

## 1. Exact Scale & Coordinate Transform (`r2b`)

Model in Roblox stud coordinates first so room clearances, stair risers, and door frames stay strictly aligned, then convert into Blender meters (`SCALE = 0.28` m/stud):

```python
SCALE = 0.28  # 1 Roblox stud = 0.28 m

def r2b(x, y, z):
    return Vector((x * SCALE, -z * SCALE, y * SCALE))
```

1. **Modeling & Baking Pass:** Keep all meshes at metric scale (`0.28 * studs`) inside Blender so Cycles lights, shadows, bounces, and camera DOF behave physically.
2. **Pre-Export Stud Scale Pass:** Before exporting `.glb` for Roblox Studio, multiply every mesh's `location` and `scale` uniformly by `1.0 / SCALE` (`~3.5714`) and run `bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)`.
3. **Why:** Roblox imports `.glb` vertex positions into Stud units cleanly at `1:1` scale with zero manual Studio rescale drift.

---

## 2. Per-Zone `1024×1024` Cycles GI + Normal + ORM Baking

Roblox `SurfaceAppearance` caps texture resolution at `1024×1024`. Group geometry into **6–8 clean architectural zones** so every room surface gets high texel density:

### Mandatory Baking Safeguards
1. **Never Bake `COMBINED` GI With `Metallic > 0`:**
   - With `use_pass_glossy = False`, metallic surfaces (`Metallic = 0.8+`) have zero diffuse albedo in Cycles and bake pure black (`#000000`).
   - **Fix:** Save all `Principled BSDF.inputs["Metallic"]` links/values, clamp `Metallic = 0.0` before baking `COMBINED` (`use_pass_direct = True`, `use_pass_indirect = True`, `use_pass_diffuse = True`), then restore original `Metallic` values before baking the Metalness channel!
2. **Preserve Source UVs (`UVMap` vs `UV_Bake`):**
   - Explicitly connect `ShaderNodeUVMap(uv_map="UVMap")` → `ShaderNodeMapping` → source `TexImage` nodes before creating and activating `UV_Bake` (`Smart UV Project`, `angle_limit=66°`, `island_margin=0.008`), otherwise Cycles reads the newly created `UV_Bake` instead of tiled materials.
3. **Planar UV Reset for Symmetrical Runners / Trim:**
   - When laying custom normalized `[0..1]` UVs onto a long symmetrical carpet runner (`add_planar_uv_quad_r`), keep `ShaderNodeMapping.Scale = (1.0, 1.0, 1.0)` — tiling factors `< 1.0` crop only one corner/edge of the pattern asymmetrically.
4. **No `PIL` in Blender's Bundled Python (glTF ORM Packing):**
   - Blender's Python includes `numpy` without `Pillow`. Bake `ROUGHNESS` and `EMIT` (wired from `Metallic`) into temporary Blender images, read via `img.pixels.foreach_get(buf)`, pack into glTF 2.0 ORM (`R = 1.0`, `G = Roughness`, `B = Metalness`), and write via `img_orm.pixels.foreach_set(...)`.
5. **Avoid Double-Crushed Dark Interiors:**
   - Split dense vertical details (such as floor-to-ceiling library book spines) into their own dedicated `1024×1024` zone (`LibZone02B_BookSpines`) rather than sharing atlas space with giant frames.
   - Add gentle perimeter bounce lights during Cycles baking and apply `+0.80` to `+1.05 EV` (`AgX - Medium High Contrast`) in `bake_img.save_render()` so dark timber and masonry retain readable grain when lit by Roblox Studio's real-time ShadowMap.

---

## 3. Seamless Normal/Roughness Map Generation (No OpenCV Wrap Crash)

OpenCV `cv2.GaussianBlur` and `cv2.Sobel` reject `cv2.BORDER_WRAP`. Pad symmetrically with NumPy before filtering, then slice the center crop back out:

```python
padded = np.pad(arr, ((pad, pad), (pad, pad)), mode="wrap")
filtered = cv2.GaussianBlur(padded, (0, 0), 9.0)[pad:-pad, pad:-pad]
```

---

## 4. Open Cloud Assets v1 & Roblox's 20 MB Cap

- Upload `.glb` (`Content-Type: model/gltf-binary`, `assetType: "Model"`) via `https://apis.roblox.com/assets/v1/assets` and poll the operation until `assetId` is returned.
- **20 MB Cap:** Keep each `.glb` under `19 MB`. For large multi-zone rooms, split cleanly into `PartA_Structure_Studs.glb` (`Zones 1..4`) and `PartB_CeilingPropsFX_Studs.glb` (`Zones 5..6 + FX_*`), sharing the same `(0, 0, 0)` origin so both bundles snap together seamlessly.
- **Zero Hardcoded Secrets:** Read API keys strictly from `ROBLOX_OPEN_CLOUD_API_KEY` or `ROBLOX_OPEN_CLOUD_KEY_FILE` and `ROBLOX_CREATOR_USER_ID` env vars.

---

## 5. Watertight Geometry & Generous Traversability Rules

1. **Zero Sky Leaks & Zero Seam Slits:**
   - Seat pitched roofs cleanly below outer wall tops at the eaves and include full-width North/South gable seals behind trusses.
   - Extend upper gallery decks slightly *into* outer perimeter walls (`±0.4` studs overlap into solid stone backing) so angled views never reveal hairline wall-to-floor slits.
2. **Playable Clearances (Roblox Character Bounds):**
   - Primary aisles & central walkways: **`>= 16–24` studs** clear width.
   - Secondary aisles around furniture & reading tables: **`>= 7.5–9` studs** (tuck chair seats partially under table overhangs).
   - Walkable staircases: **`>= 7.5` studs** wide, **`<= 0.75`-stud** risers, **`>= 1.4`-stud** treads, solid under-stair bases down to `Y = 0` (eliminates acute wedge traps), and **`>= 10` studs** overhead clearance above every step.
   - Walkable mezzanine galleries: **`>= 8.5–11` studs** clear deck width with continuous guardrails (`~3.5` studs tall).
3. **Separate Emissive & Glass Meshes (`FX_*`):**
   - Keep windows, banker lamp shades, chandelier flames, and fireplace embers out of the matte baked `SurfaceAppearance` zones (`FX_*` separate `MeshPart`s) so Studio can drive crisp `Glass`, glowing `Neon`, and real-time `PointLight` / `SpotLight` atmosphere.

---

## 6. Roblox Runtime Spawning, Camera & Plugin API Gotchas

- **Roof-Push Bug on Enclosed Buildings:** When an enclosing `MeshPart` (`CollisionFidelity = PreciseConvexDecomposition`) forms a solid ceiling directly above a `SpawnLocation`, Roblox's spawn check can push spawning characters up onto the roof (`Y = 30+`). Always pair enclosed interiors with a `ServerScriptService` `CharacterAdded` placement guard (`RunService.Heartbeat:Wait()` + `char:PivotTo(INSIDE_SPAWN_CF)` + velocity reset).
- **Tight Interior Camera Collapse:** Set `StarterPlayer.DevCameraOcclusionMode = Enum.DevCameraOcclusionMode.Invisicam` and `CameraMinZoomDistance = 5.5` so ceilings, chandeliers, or tight corridor arches never force the camera into `0.5`-stud first-person invisibility during third-person exploration.
- **Plugin Capability Limits:** Studio plugins run at `Plugin` security and **cannot** read or write `RobloxScript`-restricted properties such as `Lighting.Technology` or `MaterialService.Use2022Materials` — set only standard properties (`Brightness`, `ExposureCompensation`, `Ambient`, `Atmosphere`, `Lights`).
- **Hinged Double Doors Near Baked Walls:** When adding swinging `TweenService` double doors in front of an existing baked plaster doorway protrusion, swing leaves **outward** into the open room/corridor rather than inward through the solid rear wall mesh.

---

## 7. Large Multi-Landmark Outdoor Worlds (`480×270+` Studs)

Single `1024×1024` lightmap atlases blur severely across `480`-stud outdoor terrain and dozens of buildings. Use **pre-tinted seamless tiled PBR PNGs** + **shared-origin modular `.glb` bundles** instead:

1. **Bake Procedural & Tinted Nodes Into Seamless `768×768` PNG Triplets:**
   - Roblox's Open Cloud glTF importer strips Blender procedural nodes (`ShaderNodeTexNoise`, `ShaderNodeTexChecker`, `ShaderNodeValToRGB`, `ShaderNodeMix`) and `KHR_texture_transform`.
   - Generate standalone seamless `*_albedo.png`, `*_normal.png` (`768×768` keeps 5-material district `.glb`s around `7–12 MB`, avoiding `> 20 MB` Open Cloud rejections that `1024×1024` lossless normals trigger), and `*_orm.png` (`512×512`) using `np.pad(..., mode="wrap")` before `Sobel`/`GaussianBlur`.
   - Ensure every `auto_uv=False` mesh (terrain, cliffs, checkerboard floors) receives explicit `bmesh` box/planar UVs, and **bake UV tiling multipliers directly into `loop[uv_layer].uv`** prior to `.glb` export.
2. **Enforce `<= 18,000` Triangles per `MeshPart`:**
   - Roblox rejects individual meshes exceeding `20,000` triangles. Split high-density heightfield terrain into quadrants (`Terrain_NW/NE/SW/SE`, `~10k` tris each) and recursively bisect any remaining mesh exceeding `18,000` tris along its longest axis before export.
3. **Zero-Drift Multi-Bundle Assembly (`MoorOriginAnchor`) & 180° GLTF Orientation:**
   - Inserting multiple `.glb` bundles with `position` or `PivotTo` stacks them by bounding-box center (scattering districts across Studio).
   - Export a shared `0.2×0.2×0.2`-stud cube named `MoorOriginAnchor` at exact `(0, 0, 0)` inside **every** `.glb` bundle. After `upload_and_insert_glb` (without `position`), run a post-import Luau pass computing `delta = MOOR_ORIGIN - anchor.Position`, shifting every `BasePart` by `CFrame.new(delta) * part.CFrame`, and destroying `MoorOriginAnchor`.
   - **GLTF 180° Compass Check:** Roblox Open Cloud GLTF import flips horizontal axes (`X -> -X, Z -> -Z`, `Orientation (0, 180, 0)` equivalent inside vertex buffers). Rotate snapped geometry models by `CFrame.new(MOOR_ORIGIN) * CFrame.Angles(0, math.pi, 0) * CFrame.new(-MOOR_ORIGIN)` so imported meshes match exported light/spawn JSON coordinates, and verify every landmark with direct downward `Workspace:Raycast` surface hits (`LM01..LM05`).
4. **Strip Volume Boxes & Recreate Studio Lighting/Atmosphere:**
   - Delete Blender `ShaderNodeVolumePrincipled` mist boxes before `.glb` export (otherwise they import as opaque grey blocks) and replace them with low-drift Studio `ParticleEmitter` mist zones.
   - Export all Blender `POINT` lights (`pos = [x/SCALE, z/SCALE, -y/SCALE]`, color, range) into a JSON manifest and spawn matching `PointLight` parts + upgrade emissive/water meshes (`Neon`, `Glass`) inside Studio.


---

<!-- Reference: references/topdown-master-map-workflow.md -->

# 90° Top-Down Master Map & Dual Depth Anything V2 Landmark Workflow

End-to-end architectural methodology for building **multi-landmark outdoor worlds** (`480×270+` studs) in Blender 5.1 Cycles without bland box terrain, scale drift, or disconnected sightlines.

---

## 1. Phase 1 — Generate the 90° Orthographic Master Story Map First

Never model a multi-district map from scattered eye-level images alone. Generate **one 90-degree top-down orthographic Master Story Map** (`16:9`, e.g., `1344×756`) first, showing:
- Multi-tier elevation belts (lowland water/marsh channels, village square plateaus, sunken terraces, elevated cliff summits).
- Looping patrol & escape routes connecting **4–6 distinct story landmarks** (bridge crossings, central village crossroads, secondary wings, cliffside climax).
- Overlay a calibrated `5%` coordinate grid (`0..100%` in `u` Left→Right and `v` Top→Bottom) onto a reference image (`00_master_grid_measure.png`) and anchor every Blender/Roblox coordinate directly via:

```python
WORLD_W = 480.0  # studs (X_r in [-240, +240])
WORLD_H = 270.0  # studs (Z_r in [-135, +135])
SCALE   = 0.28   # meters / stud

def uv_to_r(u_pct, v_pct, y=0.0):
    return ((u_pct / 100.0 - 0.5) * WORLD_W, y, (v_pct / 100.0 - 0.5) * WORLD_H)
```

---

## 2. Phase 2 — Dual Depth Anything V2 Calibration

Extract **16-bit inverse disparity (`depth_anything_v2_vits.onnx`)** at **two distinct scales**:

### A. Top-Down Terrain Heightfield (`master_heightfield.npy`)
1. Run `Depth Anything V2` on `00_master_story_map.jpg` (`master_map_depth_16bit.png`).
2. **Detrend 2D Perspective Gradient:** Even "90° top-down" AI renders carry subtle vertical camera tilt bias. Fit and subtract a least-squares 2D plane (`A = [1, uu, vv]`, `np.linalg.lstsq`) before smoothing with `GaussianBlur`, isolating pure local terrain relief.
3. **Playable Elevation Flattening + Localized Cove Carving:** Blend the detrended relief with explicit `smoothstep` / `ellipse_mask` terrace masks (flat `Y = 0` village square, sunken creek/marsh basins at `Y = -11.5`, elevated summit plateau at `Y = +22.0`).
   - **Shoreline Check:** Always probe `master_heightfield.npy` at docks, waterwheel pits, and boat slips *before* modeling (`y <= water_y - 1.5`) and carve localized cove masks (`mill_cove`, `boathouse_cove`) east/west of the main lagoon so terrain never clips inside water-level structures.
4. **Zero Floating Props (`sample_terrain_y`):** Every tree trunk, gravestone, wall run, pier, boulder, and cobblestone path on uneven hills must sample bilinear elevation directly from `h_grid` and sink foundations `-2.0` to `-3.5` studs below terrain surface.

### B. Sequential Landmark Eye-Level Concept + Inverse-Depth Probes
Build the world **strictly one landmark at a time** (do not block out the whole map in one giant pass):
1. Generate a `16:9` eye-level concept render standing at the arrival threshold of **Landmark N**.
2. Run `Depth Anything V2` with explicit `--probes-json` normalized `(x, y)` coordinates on hero structures (e.g., `FountainRim`, `GatePier`, `Waterwheel`, `Belltower`, `SkyHorizon`) to lock vertical proportions, ridge silhouettes, and sightline depth before writing geometry.

---

## 3. Phase 3 — Modular Geometry Craft & Anti-Slop Checks

- **Hollow Enclosures (Never Solid Caps):** Open basins, fire braziers, fountains, open belltowers, and caves must be built from radial wall rings / 4 separate walls (`bm.faces`), never a capped `create_cone`/`add_cyl_y_r` cylinder (which turns open fire pits or dry fountains into glowing flat plates).
- **Consistent Coordinate Helpers (`local_to_r`, `add_pier`):**
  - Transform building sub-parts via a single `local_to_r(cx, cy, cz, yaw_deg, lx, ly, lz)` helper so asymmetric wings, angled gables, open doorways, porches, and waterwheels stay strictly aligned.
  - Anchor cliffside piers/ruins via `add_pier(cx, cz, sx, sz, top_rel_y)` computing `(deep_base + y0 + top_rel_y) * 0.5` and height `(y0 + top_rel_y) - deep_base`. Never mix `deep_base + constant_h` with absolute `y0 + offset` for finial spires — changing `deep_base` silently floats spires in the sky.
- **Organic Cliff Shaders (No Geometric Voronoi Honeycomb):** Never drive flat-faceted `smooth=False` boulders with `Voronoi(DISTANCE_TO_EDGE)` — it produces artificial polygonal honeycombs. Layer coarse (`Scale=3.2`) + fine (`Scale=14.0`) FBM `Noise` into bump on `smooth=True` displaced `subdiv=2` icospheres.
- **Feathered Volume Mist (Blender 5.1):** Use `Generated` Z coordinate with an `EASE` `ValToRGB` ramp fading smoothly to `0.0` below `Z = 0.85` (always find ramp nodes by `node.type == "VALTORGB"`, never localized `nodes["ColorRamp"]`), eliminating hard atmospheric horizon boxes.
- **Playable Gate & Arch Clearances:** Swing hinged graveyard/manor gate leaves wide open (`~68°`) and keep bridge/creek channels free of center-channel boulders.

---

## 4. Phase 4 — Mandatory `1:1` Top-Down Edge-Overlay Verification Gate

After building **every landmark**, render Blender's orthographic `Cam_TopDownMaster` (`ortho_scale = WORLD_W * SCALE`, `location = (0, 0, +240*SCALE)`) alongside 2 eye-level perspective hero shots:
1. Run `compare_topdown.py` (`FULL REF`, `FULL BLENDER ORTHO`, `FULL 50/50 + REF EDGES`, plus zoomed ROI crop `u0..u1, v0..v1`) extracting **Canny cyan reference contours** from `00_master_story_map.jpg` onto the Blender render.
2. Visually inspect **both** the zoomed `50/50 + REF EDGES` overlay and every eye-level Cycles render before moving to the next landmark. Fix any rotated cottage angle, overhanging gable finial, floating rafter, camera collision, or boulder placement immediately.
