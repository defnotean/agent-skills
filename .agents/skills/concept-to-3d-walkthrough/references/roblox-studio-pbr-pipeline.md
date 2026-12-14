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
