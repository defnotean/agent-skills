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
