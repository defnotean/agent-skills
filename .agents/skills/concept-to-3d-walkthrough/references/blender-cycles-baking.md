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
