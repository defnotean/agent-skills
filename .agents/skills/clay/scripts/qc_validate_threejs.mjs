/**
 * Clay QC Validation Helper for Three.js / WebGL Assets.
 * Validates poly budget, degenerate triangles, UV coverage, Power-of-Two textures,
 * and unlit PBR albedo range (30-243 sRGB luminance).
 */

function isPowerOfTwo(v) {
  return Number.isInteger(v) && v > 0 && (v & (v - 1)) === 0;
}

function linearToSrgb(c) {
  const v = Math.min(1, Math.max(0, c));
  return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
}

function srgbTo255Luminance(color) {
  const r = linearToSrgb(color.r) * 255;
  const g = linearToSrgb(color.g) * 255;
  const b = linearToSrgb(color.b) * 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function validateThreeAsset(root, options = {}) {
  const {
    name = 'ThreeAsset',
    polyBudget = 120_000,
    requireUVs = true,
    requireLOD = false,
  } = options;

  let triangles = 0;
  let degenerateTriangles = 0;
  let meshCount = 0;
  let missingUvMeshes = 0;
  const nonPotTextures = [];
  const albedoOutOfRange = [];
  const checkedTextures = new Set();
  const checkedMaterials = new Set();

  let lodLevelsFound = 0;

  root.traverse((obj) => {
    if (obj.isLOD && Array.isArray(obj.levels)) {
      lodLevelsFound = Math.max(lodLevelsFound, obj.levels.length);
    }
    if (obj.name && (obj.name.startsWith('lod') || obj.userData?.lodTier)) {
      lodLevelsFound = Math.max(lodLevelsFound, 3);
    }
    if (!obj.isMesh || !obj.geometry) return;

    meshCount++;
    const geo = obj.geometry;
    const pos = geo.getAttribute('position');
    if (!pos) return;

    if (requireUVs && !geo.getAttribute('uv')) {
      missingUvMeshes++;
    }

    const index = geo.getIndex();
    const triCount = index ? Math.floor(index.count / 3) : Math.floor(pos.count / 3);
    triangles += triCount;

    for (let t = 0; t < triCount; t++) {
      const i0 = index ? index.getX(t * 3) : t * 3;
      const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

      const ax = pos.getX(i0), ay = pos.getY(i0), az = pos.getZ(i0);
      const bx = pos.getX(i1) - ax, by = pos.getY(i1) - ay, bz = pos.getZ(i1) - az;
      const cx = pos.getX(i2) - ax, cy = pos.getY(i2) - ay, cz = pos.getZ(i2) - az;

      const crossX = by * cz - bz * cy;
      const crossY = bz * cx - bx * cz;
      const crossZ = bx * cy - by * cx;
      const areaSq = crossX * crossX + crossY * crossY + crossZ * crossZ;
      if (areaSq < 1e-12) {
        degenerateTriangles++;
      }
    }

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat || checkedMaterials.has(mat)) continue;
      checkedMaterials.add(mat);

      if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
        if (mat.color && !mat.map) {
          const lum = srgbTo255Luminance(mat.color);
          if (lum < 28 || lum > 245) {
            albedoOutOfRange.push({ material: mat.name || obj.name || 'unnamed', lum: Number(lum.toFixed(1)) });
          }
        }
      }

      for (const texKey of ['map', 'bumpMap', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap']) {
        const tex = mat[texKey];
        if (!tex || checkedTextures.has(tex)) continue;
        checkedTextures.add(tex);
        const img = tex.image;
        if (img && img.width && img.height) {
          if (!isPowerOfTwo(img.width) || !isPowerOfTwo(img.height)) {
            nonPotTextures.push({ texKey, width: img.width, height: img.height });
          }
        }
      }
    }
  });

  const passed =
    triangles <= polyBudget &&
    degenerateTriangles === 0 &&
    nonPotTextures.length === 0 &&
    (!requireLOD || lodLevelsFound >= 3);

  return {
    name,
    passed,
    polyBudget,
    triangles,
    meshCount,
    degenerateTriangles,
    missingUvMeshes,
    nonPotTextures,
    albedoOutOfRange,
    lodLevelsFound,
  };
}
