---
name: 3d-craft
description: Principles, architecture, and execution standards for world-class 3D web development, spatial UI, WebGL, and Three.js engineering. Use when building, designing, optimizing, or rendering interactive 3D scenes, models, shaders, particle systems, or spatial interactive web applications to avoid naive "3D slop" (flat lighting, plastic materials, un-damped jerky cameras) and deliver production-grade, 60 FPS cinematic 3D graphics on par with Bruno Simon, Yuri Artiukh, and Awwwards-winning spatial web experiences.
---

# 3D Craft & Spatial Engineering Standard

A comprehensive engineering runbook for creating high-craft, cinematic, 60 FPS interactive 3D web applications using Three.js, WebGL, and GLSL shaders.

---

## 1. The Anti-3D-Slop Directive (Zero-Tolerance Pitfalls)

Naive or AI-generated 3D scenes look like amateur tech demos. To achieve world-class spatial engineering, the following tropes are **strictly prohibited**:

| Naive 3D Slop | Why It Fails | Elite Alternative |
| :--- | :--- | :--- |
| **Flat Ambient Light Wash** | Ambient light at intensity 1.0 eliminates contrast, flattening 3D volume into 2D mush. | Directional 3-Point Studio Lighting (Key, Fill, Rim) with ambient occlusion and soft shadow mapping. |
| **Plastic `MeshStandardMaterial`** | Default roughness 0.5 without environment reflections looks like cheap plastic toy injection molds. | `MeshPhysicalMaterial` with clearcoat, transmission, metalness contrast, and studio HDR specular reflections. |
| **Blown-Out Emissive Blobs** | Emissive spheres with low bloom thresholds create solid white unreadable glare that hides all model facets. | Calibrated `UnrealBloomPass` (threshold `0.55 - 0.60`, strength `1.0 - 1.25`) with micro-singularity cores and jewel facet refraction. |
| **Square Pixel Particle Confetti** | Default `THREE.Points` render harsh 1990s square raster pixels. | Soft Gaussian radial alpha discs generated via HTML5 canvas gradient sprites with `AdditiveBlending`. |
| **Un-damped Jerky OrbitControls** | `enableDamping = false` abruptly freezes the scene upon mouse release; unconstrained distance clips geometry. | Damped inertia (`enableDamping = true`, damping factor `0.05`), clamped orbit bounds, and smooth mouse parallax lerping. |
| **The Empty Black Void** | Objects floating in raw `#000000` with no grounding look disconnected and primitive. | Polar holographic ground stage with concentric radar rings, azimuth laser rays, and contact shadow catchers (`ShadowMaterial`). |
| **Uncapped `devicePixelRatio`** | Running at native 3x or 4x Retina resolution causes extreme thermal throttling and frame drops. | Always clamp: `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`. |
| **Leaked WebGL Geometries** | Neglecting to call `.dispose()` causes GPU memory bloat and context loss in SPAs. | Explicit lifecycle management calling `geometry.dispose()`, `material.dispose()`, and `texture.dispose()`. |

---

## 2. The 8 Core Architectural Pillars

### Pillar 1: Procedural Studio Environment Maps (Zero External Assets)
Physical materials require an environment map (`scene.environment`) to calculate realistic specular reflections on metals and clearcoats. Generate a virtual 3-point softbox studio in-memory using `WebGLCubeRenderTarget` and `CubeCamera`:
```javascript
const cubeRenderTarget = new THREE.WebGLCubeRenderTarget(256, {
  format: THREE.RGBFormat,
  generateMipmaps: true,
  minFilter: THREE.LinearMipmapLinearFilter,
  magFilter: THREE.LinearFilter
});
const cubeCamera = new THREE.CubeCamera(0.1, 50, cubeRenderTarget);
const studioEnvScene = new THREE.Scene();
studioEnvScene.background = new THREE.Color(0x040508);

// Add ceiling white softbox + cyan key panel + emerald fill panel
const ceilBox = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
ceilBox.rotation.x = Math.PI / 2; ceilBox.position.y = 5;
studioEnvScene.add(ceilBox);

const sideKey = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
sideKey.position.set(-5, 1, -3); sideKey.lookAt(0, 0, 0);
studioEnvScene.add(sideKey);

cubeCamera.update(renderer, studioEnvScene);
scene.environment = cubeRenderTarget.texture;
```

### Pillar 2: Physically Based Rendering (PBR) & Jewel-Grade Facets
- Configure photographic ACES Filmic tone mapping:
  ```javascript
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  ```
- **Machined Metals**: Anodized titanium (`metalness: 0.94`, `roughness: 0.16`, `clearcoat: 1.0`, `clearcoatRoughness: 0.08`) contrasted with obsidian carbon (`color: 0x090d16`, `metalness: 0.88`, `roughness: 0.22`).
- **Refractive Crystalline Monoliths**:
  ```javascript
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x00f0ff,
    metalness: 0.05,
    roughness: 0.06,
    transmission: 0.92,
    ior: 1.54,
    transparent: true,
    opacity: 0.88,
    clearcoat: 1.0,
    flatShading: true, // Crucial for catching specular glints across facets
    envMap: cubeRenderTarget.texture
  });
  ```
- **Micro-Singularity Energy Cores**: Nest a concentrated emissive sphere (`radius: 0.18`, color `#70f3ff`) paired with an internal `THREE.PointLight(0x00f0ff, 2.5, 6)` inside the refractive crystal.

### Pillar 3: Optical Bloom Calibration
Bloom makes lasers, energy tracers, and glowing cores feel luminous, but misconfigured bloom causes catastrophic glare blobs:
```javascript
const bloomPass = new THREE.UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.15,  // Strength: calibrated intensity
  0.45,  // Radius: smooth soft dispersion
  0.58   // Threshold: MUST BE 0.55 - 0.60 so ONLY true emissive elements bloom!
);
composer.addPass(bloomPass);
```

### Pillar 4: Gaussian Radial Bokeh Particle Sprites
Never use plain square pixel points. Generate a smooth Gaussian alpha radial gradient disc on an off-screen HTML5 canvas:
```javascript
function createParticleSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 64; canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(0, 240, 255, 0.85)');
  grad.addColorStop(0.7, 'rgba(0, 240, 255, 0.2)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.Texture(canvas);
  tex.needsUpdate = true;
  return tex;
}
```

### Pillar 5: Polar Holographic Ground Stages
Ground floating assemblies with high-tech stages:
- **Shadow Catcher Floor**: `PlaneGeometry` with `ShadowMaterial({ opacity: 0.5 })` receiving PCF soft directional shadows.
- **Concentric Radar Rings**: `RingGeometry` with subtle cyan and emerald opacity.
- **Polar Azimuth Laser Rays**: Thin `LineBasicMaterial` rays extending radially.

### Pillar 6: Kinematic Multi-Layer Assemblies & Exploded Views
- Organize assemblies into discrete structural components:
  1. Top Armature Ring with radial brackets & neon status trace
  2. Base Magnetic Induction Stator with 16 induction teeth
  3. Counter-Rotating Gyroscopic Gimbal Ring
  4. Faceted Refractive Monolith with internal wireframe lattice
  5. Zero-Point Singularity Core with dual orbital energy halos
- **Exploded View Kinematics**:
  ```javascript
  explodeAmount += (targetExplode - explodeAmount) * 0.075;
  topArmature.position.y = explodeAmount * 1.8;
  baseArmature.position.y = -explodeAmount * 1.6;
  midGimbal.position.x = explodeAmount * 1.5;
  crystalGroup.position.z = explodeAmount * 1.4;
  ```
- **3D Screen Callout Pins**: Project 3D vector coordinates onto 2D HUD overlays (`vector.project(camera)`) and cleanly hide tags when reassembled.

### Pillar 7: Camera Choreography & Ergonomics
- OrbitControls with damped inertia: `enableDamping = true`, `dampingFactor = 0.05`.
- Perspective lerping: Camera smoothly transitions between Hero 3/4, Top Zenith, and Close Core views:
  ```javascript
  camera.position.x += (target.x - camera.position.x) * 0.06;
  camera.position.y += (target.y - camera.position.y) * 0.06;
  camera.position.z += (target.z - camera.position.z) * 0.06;
  ```

### Pillar 8: Spatial Acoustics & Telemetry
- Synthesize procedural audio with Web Audio API:
  - 55 Hz Sub-A sawtooth drone through lowpass filter at 140 Hz for continuous electromagnetic hum.
  - Frequency ramp oscillators (`180 Hz -> 40 Hz`) for pneumatic actuation sound effects during disassembly.
- Real-time telemetry: Live FPS counter, draw call monitor, and vertex count displayed in glassmorphic HUD.

---

## 3. Stylized Voxel & Minecraft 3D Craft (Blockbench-Grade Engineering)

When engineering Minecraft, voxel, or Blockbench-style 3D models and interactive scenes, generic WebGL/Three.js practices produce muddy, plastic, and unauthentic results. Follow these strict mathematical and visual principles to match the visual fidelity of Minecraft Dungeons and high-end Minecraft cinematics:

### Principle 1: The 1:1 Texel Density Law (Zero Stretched Pixels)
In authentic Minecraft art, **1 standard block = 1.0 unit = 16 pixels** (`U = 1.0 / 16.0 = 0.0625`).
- **Never stretch a fixed 16x16 texture onto arbitrary cuboid dimensions.** Stretched pixels destroy the voxel aesthetic.
- Every cuboid of size `(pw, ph, pd)` in pixel integers must have its 6 individual faces mapped with canvases of exact pixel dimensions:
  - `+X` (Right) & `-X` (Left): Canvas resolution `pd` × `ph` pixels
  - `+Y` (Top) & `-Y` (Bottom): Canvas resolution `pw` × `pd` pixels
  - `+Z` (Front) & `-Z` (Back): Canvas resolution `pw` × `ph` pixels
- Apply `THREE.NearestFilter` to both `minFilter` and `magFilter`, and disable mipmaps (`generateMipmaps = false`) to guarantee razor-sharp square pixels at any zoom level.

```javascript
const U = 1.0 / 16.0; // Exact Minecraft texel unit (0.0625)

function createMinecraftBox(pw, ph, pd, materialType, customConfig = {}) {
  // Generate 6 individual pixel-perfect face materials: [+X, -X, +Y, -Y, +Z, -Z]
  const mats = [
    createPixelFace(pd, ph, materialType, '+X', customConfig),
    createPixelFace(pd, ph, materialType, '-X', customConfig),
    createPixelFace(pw, pd, materialType, '+Y', customConfig),
    createPixelFace(pw, pd, materialType, '-Y', customConfig),
    createPixelFace(pw, ph, materialType, '+Z', customConfig),
    createPixelFace(pw, ph, materialType, '-Z', customConfig)
  ];
  const geo = new THREE.BoxGeometry(pw * U, ph * U, pd * U);
  const mesh = new THREE.Mesh(geo, mats);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
```

### Principle 2: Directional Texel Shading & Hand-Painted Pixel Edge Bevels
Authentic pixel-art textures are not flat blocks of solid color. They use deliberate directional shading baked into the texels:
- **Top and Left Highlight (North/West Bevel)**: Paint a 1-pixel highlight band along `y = 0` and `x = 0` using a lighter shade in the palette.
- **Bottom and Right Ambient Shadow (South/East Rim)**: Paint a 1-pixel ambient shadow line along `y = h - 1` and `x = w - 1`.
- **Procedural Palette Quantization**: Use tightly curated 4-to-5 color palettes per material:
  - **Chiseled Deepslate / Netherite**: `['#13151c', '#1a1d26', '#222733', '#2b3140', '#353c4e']`
  - **Trial Gold / Brass Rims**: `['#78350f', '#b45309', '#d97706', '#f59e0b', '#fbbf24', '#fef08a']`
  - **Soul Core / Diamond Crystals**: `['#0891b2', '#06b6d4', '#22d3ee', '#67e8f9', '#ffffff']`
  - **Ancient Leather Wrap**: `['#240d02', '#451a03', '#572006', '#78350f', '#9a3412']`

### Principle 3: Blockbench-Grade Stepped Cuboid Hierarchy
Never approximate complex geometry with single primitives or curved shapes. Build intricate silhouettes using discrete cuboid steps:
- **Serrated Diamond Blades**: Form edges using a 45-degree voxel staircase of 1x1 or 2x2 cuboids cascading up the blade spine and converging at a stepped chevron tip.
- **Chamfered Hammer Heads**: Cut 45-degree corners by subtracting/stepping outer cuboids, and frame with stepped gold collar flanges (e.g. 10x2x10 -> 8x2x8 -> 6x2x6 neck).
- **Protruding 3D Features**: Protrude glowing energy cores and striking anvil plates outward from the base housing rather than painting them onto a flat face.

### Principle 4: Dungeon Atmospheric Lighting & Voxel Sconces
Ground the weapon in an authentic atmospheric environment:
- **Atmospheric Depth Fog**: Use `THREE.FogExp2(0x060810, 0.035)` to create mood and dungeon depth.
- **Key & Soul Fill Lighting**: Pair a warm key light (`0xfff5e6`, intensity 2.4) with a cool cyan Soul Light (`0x00f0ff`, intensity 2.0).
- **In-Scene Soul Lanterns**: Place voxel soul lanterns with point lights around the pedestal to cast dynamic local highlights onto the weapon's gold rims and deepslate facets.
- **Chiseled Runed Altar**: Rest the weapon on a multi-tier chiseled deepslate altar with glowing cyan runes carved into the column sides.

### Principle 5: Kinetic Minecraft Physics (Smash Attack & Exploded Assembly)
- **1.21 Heavy Mace Smash Attack**:
  - Implement a kinetic leap, overhead arc swing, and violent impact down on the altar.
  - Pair with a deep synthesized subterranean bass thump via Web Audio API (`55 Hz` frequency sweep down to `20 Hz`).
  - Trigger a four-corner diamond shockwave on the altar floor with flying voxel block debris particles.
- **Exploded Voxel Assembly**:
  - Smoothly translate each discrete cuboid group (head housing, gold rims, soul core, collars, shaft, pommel, altar blocks) outward along local coordinate axes with spring damping.
  - Project 3D coordinate callout pins to annotate each Minecraft voxel component.

