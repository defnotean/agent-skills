# Clay Provider & Format Reference Matrix

## 1. 3D Generation Providers & Speed Benchmarks

| Provider / Model | Primary Strength | Typical Speed | Output / Topology Notes |
| --- | --- | --- | --- |
| **Tripo P1 Smart Mesh** | Native low-poly game assets | ~2s | Clean quad-dominant 48–20K faces, animation-ready loops |
| **Tripo H3.1** | High-fidelity image-to-3D | ~20–30s | Precision geometry & textured glTF/FBX output |
| **Meshy 6** | Rapid iteration & cleanup tools | ~30–60s | Built-in remesh, retexture, auto-rig, `Low Poly Mode`, `remove_lighting`, `3MF` print export |
| **Rodin Gen-2** | Hero photorealism / archviz | ~60–180s | 10B params, 4K+ PBR textures (slowest, highest detail) |
| **Hunyuan3D 3.0** | Production PBR + auto-rigging | ~45–90s | 3D-DiT (`1536^3`, 3.6B voxels), Mixamo/UE/Unity skeleton export, multi-view support |
| **Hunyuan3D 3.5** | Speed + ultra-res PBR balance | <60s | Up to 8K PBR textures, 2M+ polygons (requires decimation/LOD for real-time) |
| **TRELLIS.2** (MIT) | Open-source image-to-3D PBR | ~3s (`512^3`), ~17s (`1024^3`) on H100 | 4B params, O-Voxel sparse voxels with full PBR + alpha/opacity |
| **PartCrafter** (OSS) | Structured part-based 3D | ~34s on H20 GPU | 2–16 semantically distinct part meshes from 1 image (ideal for articulated/printable assets) |
| **Sloyd** | Parametric template library | <2s | Slider customization over fixed templates (not open-ended generative AI) |
| **CSM** | Hosted 3D API | — | Acquired by Google (Jan 2026); verify API continuity before new dependencies |

## 2. Format & Texture Minimums

- **Web / Interactive:** `glTF` / `GLB` (+ Draco / Meshopt compression)
- **Game Engines:** `FBX` or `glTF` (Unity/Unreal/Godot) or **OpenUSD** (26.03+ / MaterialX / OpenPBR)
- **3D Printing:** `3MF` (preferred over STL for scale/units/color parts; always run manifold & slicer check)
- **3D Gaussian Splatting (3DGS):**
  - Interchange: `KHR_gaussian_splatting` glTF extension or OpenUSD 26.03 Particle Fields
  - Compression: **SPZ** (Niantic MIT, ~90% size reduction)
  - UE5 Rendering: **NanoGS** (Nanite-style culling)
- **Texture Resolution Floors (Power-of-Two strictly required for mipmapping):**
  - Standard Game Assets: `2048x2048` (procedural WebGL tiles `256`/`512` acceptable if budget-bound and explicitly PoT)
  - Hero / Close-up Assets: `4096x4096`
  - Cinematic / Archviz: `4096x4096+`
- **PBR Albedo Rules:**
  - Unlit diffuse/albedo (`remove_lighting` enabled); no baked shadows or specular highlights in albedo
  - sRGB channel luminance bounded within **`30–243`** (0–255 scale)
