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
