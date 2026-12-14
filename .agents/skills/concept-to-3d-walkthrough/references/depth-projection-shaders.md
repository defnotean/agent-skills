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
