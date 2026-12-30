# Anime-Style Grasses Tutorial for the Agent

> **How to Use This Guide:**
> This file teaches any AI agent how to build **lush, Studio Ghibli / Anime-style meadows** in Three.js at **60 FPS**—**NOT** spiky low-poly clumps or flat rectangular cards.
> Click any section below to expand it. Full code is kept inside collapsible chambers so the page stays clean until you click to view it.

---

<details open>
<summary><h2>1. Reference Visuals &amp; What the User Approved</h2></summary>

These two reference images define our exact visual target:
1. **Continuous Painterly Meadow Carpet + Crisp Cast Shadows + White Wildflowers** (`./assets/refs/ghibli_meadow_ref_1.jpg`)
2. **Dense, Slender, Wind-Aligned Sweeping Grass + Luminous Sunlit Tips** (`./assets/refs/ghibli_meadow_ref_2.jpg`)

![Ghibli Meadow Reference 1 — Dense Sweeping Foreground Grass](./assets/refs/ghibli_meadow_ref_1.jpg)
![Ghibli Meadow Reference 2 — Painterly Meadow Base & White Wildflowers](./assets/refs/ghibli_meadow_ref_2.jpg)

</details>

---

<details open>
<summary><h2>2. Mistake-Prevention Checklist (NEVER Repeat These Mistakes)</h2></summary>

Why our **first attempt (v1)** looked like sparse, spiky "seed probes" instead of a Ghibli meadow—and what you must **NEVER** do again:

- [ ] **NEVER spawn sparse radial "starburst" clumps:** In v1, we spawned `5` short (`0.36–0.58 m`), thick (`0.085 m`) blades fanned out in a full `360°` circle (`yaw = (b/blades) * 2π`) with only `2,400` instances. That left huge bare gaps and made every tuft look like a spiky starfish. **Fix:** Use `6,500` tight, slender (`0.048 m` wide), taller (`0.42–0.88 m`) `9`-blade clumps aligned mostly parallel to the wind (`yaw` within `±0.55 rad`).
- [ ] **NEVER mix dark dirt/brown ground under anime grass:** If the terrain underneath is dark dirt or gray rock, grass clumps look like stickers sitting on bare soil. **Fix:** Match the terrain underneath to the exact Ghibli meadow palette (`#5bb83c` in sun, `#256145` in shadow).
- [ ] **NEVER blend 4 muddy greens:** Blending `#1d4a46 → #3d9444 → #82d44e → #c4f26b` looks muddy. **Fix:** Use a crisp 2-tone Ghibli cel separation: **cool emerald-teal shadows** (`#256145`) vs. **bright sunlit lime-yellow highlights** (`#5bb83c → #9be64c → #d8fa7c`).
- [ ] **NEVER forget white wildflowers:** Without scattered white wildflower dots (`420` instances), the meadow lacks scale and Ghibli softness.
- [ ] **NEVER use random `tiltX/Z` everywhere or flat billboard cards** for hero anime grass, and **NEVER** enable `castShadow` / `receiveShadow` on `6,500` grass clumps (kills FPS).

</details>

---

<details>
<summary><h2>3. Approved v2 Production Code (Use This for All Upcoming Tasks)</h2></summary>

**Simple Explanation:**
- **Geometry & Flow:** `buildAnimeBladeClumpGeometry()` builds `9` slender, arched blades per clump (`0.048 m` wide, `0.42–0.88 m` tall, `4` segments, `0.24 m` bend) flowing together in one unified wind direction.
- **Terrain Normal Transfer:** `aTerrainNormal` samples `getGroundY(x, z)` via finite differences so the entire field shades as one smooth, painterly hillside instead of noisy dark/light strands.
- **Wind Animation:** The vertex shader samples `uCloudMap` (`createPosterizedCloudMap`) and sweeps rolling waves (`sweepBand`) across `worldPos.xz`, leaning blades along `uWindDir` (`(0.88, 0.47)`) weighted by `uv.y * uv.y` (roots pinned at `Y = 0`) while boosting sunlit tip sheen (`gustSheen * uGustBoost`).
- **Wildflowers:** `420` `PlaneGeometry(0.11, 0.11)` white (`0xf7fbef`) wildflowers are instanced inside the same factory at `getGroundY(x, z) + 0.24..0.48 m`.
- **Lag-Free 60 FPS:** Everything renders in **2 GPU draw calls total** (`1` `InstancedMesh` for `6,500` grass clumps + `1` `InstancedMesh` for `420` wildflowers), with `castShadow = false`, `receiveShadow = false`, `frustumCulled = false`, and zero per-frame allocations inside `animate()`.

<details>
<summary>View Full Code: Approved <code>anime_grass_factory.js</code> (v2)</summary>

```javascript
/**
 * ============================================================================
 * ANIME / GHIBLI MEADOW FACTORY v2 — Reference-Matched
 * ============================================================================
 * Combines:
 *  1. High-density wind-aligned arched blades (no radial starburst gaps)
 *  2. Crisp Ghibli sunlit-lime vs. cool-emerald cel shading
 *  3. Integrated white wildflowers
 */

function hash2D(a, b) {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function createPosterizedCloudMap(THREE, size = 256, bands = 2) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const data = img.data;

  const smooth = (t) => t * t * (3 - 2 * t);
  const noise = (x, y, freq) => {
    const fx = x * freq, fy = y * freq;
    const ix = Math.floor(fx), iy = Math.floor(fy);
    const ux = smooth(fx - ix), uy = smooth(fy - iy);
    const a = hash2D(ix % freq, iy % freq);
    const b = hash2D((ix + 1) % freq, iy % freq);
    const c = hash2D(ix % freq, (iy + 1) % freq);
    const d = hash2D((ix + 1) % freq, (iy + 1) % freq);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size;
      const n = noise(u, v, 3) * 0.62 + noise(u, v, 6) * 0.26 + noise(u, v, 12) * 0.12;
      const stepped = smooth(Math.max(0, Math.min(1, (n - 0.42) / 0.18)));
      const val = Math.round(stepped * 255);
      const idx = (y * size + x) * 4;
      data[idx] = val; data[idx + 1] = val; data[idx + 2] = val; data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function buildAnimeBladeClumpGeometry(THREE, cfg = {}) {
  const blades = cfg.blades_per_clump ?? 9;
  const baseW = cfg.blade_width_m ?? 0.048;
  const minH = cfg.blade_height_min_m ?? 0.42;
  const maxH = cfg.blade_height_max_m ?? 0.88;
  const segs = cfg.vertical_segments ?? 4;
  const bend = cfg.curve_bend_m ?? 0.24;
  const spread = cfg.clump_spread_radius_m ?? 0.18;

  const positions = [], uvs = [], normals = [], indices = [];
  let vOffset = 0;

  for (let b = 0; b < blades; b++) {
    const ox = (hash2D(b, 1.7) - 0.5) * spread * 2.0;
    const oz = (hash2D(b, 2.9) - 0.5) * spread * 2.0;
    const yaw = (hash2D(b, 3.1) - 0.5) * 0.95;
    const bh = minH + hash2D(b, 4.1) * (maxH - minH);
    const bBend = bend * (0.65 + hash2D(b, 6.3) * 0.85);
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw);

    for (let s = 0; s < segs; s++) {
      const yNorm = s / segs;
      const halfW = baseW * 0.5 * (1.0 - yNorm * 0.82);
      const y = yNorm * bh;
      const zCurve = yNorm * yNorm * bBend;

      for (const side of [-1, 1]) {
        const lx = side * halfW;
        positions.push(ox + lx * cosY + zCurve * sinY, y, oz - lx * sinY + zCurve * cosY);
        uvs.push(side < 0 ? 0 : 1, yNorm);
        normals.push(0, 1, 0);
      }

      if (s < segs - 1) {
        const r0 = vOffset + s * 2, r1 = r0 + 2;
        indices.push(r0, r0 + 1, r1, r0 + 1, r1 + 1, r1);
      }
    }

    const tipIdx = vOffset + segs * 2;
    positions.push(ox + bBend * sinY, bh, oz + bBend * cosY);
    uvs.push(0.5, 1.0);
    normals.push(0, 1, 0);

    const lastRow = vOffset + (segs - 1) * 2;
    indices.push(lastRow, lastRow + 1, tipIdx);
    vOffset += segs * 2 + 1;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  return geo;
}

function buildWildflowerGeometry(THREE) {
  const geo = new THREE.PlaneGeometry(0.11, 0.11);
  geo.rotateX(-Math.PI * 0.35);
  return geo;
}

export function createAnimeGrassField(
  THREE,
  { config = {}, getGroundY = null, sunDirection = [0.55, 0.72, 0.42] } = {}
) {
  const clumpCfg = config.clump_geometry ?? {};
  const scatCfg = config.scattering ?? {};
  const shadeCfg = config.anime_shading ?? {};
  const windCfg = config.wind_wave ?? {};

  const count = scatCfg.instance_count ?? 6500;
  const flowerCount = scatCfg.flower_count ?? 420;
  const areaW = scatCfg.area_width_m ?? 22.0;
  const areaD = scatCfg.area_depth_m ?? 22.0;
  const scaleMin = scatCfg.scale_min ?? 0.78;
  const scaleMax = scatCfg.scale_max ?? 1.42;
  const excludeHalfW = scatCfg.exclude_path_half_width_m ?? 0.0;
  const fps = windCfg.fps ?? 30;
  const gustSpeed = windCfg.gust_speed ?? 1.65;

  const geometry = buildAnimeBladeClumpGeometry(THREE, clumpCfg);
  const cloudMap = createPosterizedCloudMap(THREE, 256, 2);
  const sunVec = new THREE.Vector3(...sunDirection).normalize();

  const uniforms = {
    uTime: { value: 0.0 },
    uCloudMap: { value: cloudMap },
    uCloudScale: { value: shadeCfg.cloud_patch_scale ?? 0.09 },
    uWindDir: { value: new THREE.Vector2(0.88, 0.47).normalize() },
    uGustAmp: { value: windCfg.gust_amplitude_m ?? 0.28 },
    uGustFreq: { value: windCfg.gust_wave_frequency ?? 0.20 },
    uGustBoost: { value: windCfg.gust_highlight_boost ?? 0.32 },
    uSunDir: { value: sunVec },
    uRootColor: { value: new THREE.Color(shadeCfg.root_shadow_hex ?? '#256145') },
    uMidColor: { value: new THREE.Color(shadeCfg.mid_meadow_hex ?? '#5bb83c') },
    uPatchColor: { value: new THREE.Color(shadeCfg.cloud_patch_light_hex ?? '#9be64c') },
    uTipColor: { value: new THREE.Color(shadeCfg.sunlit_tip_hex ?? '#d8fa7c') },
    uCelThresh: { value: shadeCfg.cel_threshold ?? 0.46 },
    uCelSoft: { value: shadeCfg.cel_softness ?? 0.06 }
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      attribute vec3 aTerrainNormal;
      uniform float uTime;
      uniform sampler2D uCloudMap;
      uniform vec2 uWindDir;
      uniform float uGustAmp;
      uniform float uGustFreq;

      varying float vHeight;
      varying float vGust;
      varying vec2 vWorldXZ;
      varying vec3 vNormalTransferred;

      void main() {
        vHeight = uv.y;
        float pinWeight = vHeight * vHeight;

        vec4 instWorld = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
        vWorldXZ = worldPos.xz;

        vec2 gustUV = instWorld.xz * (uGustFreq * 0.18) - uWindDir * (uTime * 0.08);
        float gustNoise = texture2D(uCloudMap, gustUV).r;

        float sweepPhase = dot(instWorld.xz, uWindDir) * uGustFreq - uTime * 0.85 + (gustNoise - 0.5) * 3.0;
        float sweepBand = pow(sin(sweepPhase) * 0.5 + 0.5, 2.2);
        float gust = clamp(gustNoise * 0.55 + sweepBand * 0.65 - 0.10, 0.0, 1.0);
        vGust = gust;

        float flutter = sin(uTime * 2.6 + instWorld.x * 1.6 + instWorld.z * 1.9) * 0.025;
        float leanAmt = (0.08 + gust * uGustAmp + flutter) * pinWeight;
        worldPos.xz += uWindDir * leanAmt;
        worldPos.y -= leanAmt * leanAmt * 0.45;

        vNormalTransferred = normalize(mix(vec3(0.0, 1.0, 0.0), aTerrainNormal, 0.94));
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uCloudMap;
      uniform float uCloudScale;
      uniform float uGustBoost;
      uniform vec3 uSunDir;
      uniform vec3 uRootColor;
      uniform vec3 uMidColor;
      uniform vec3 uPatchColor;
      uniform vec3 uTipColor;
      uniform float uCelThresh;
      uniform float uCelSoft;

      varying float vHeight;
      varying float vGust;
      varying vec2 vWorldXZ;
      varying vec3 vNormalTransferred;

      void main() {
        float cloud = texture2D(uCloudMap, vWorldXZ * uCloudScale).r;
        float ndl = clamp(dot(normalize(vNormalTransferred), normalize(uSunDir)), 0.0, 1.0);
        float celLight = smoothstep(uCelThresh - uCelSoft, uCelThresh + uCelSoft, ndl * 0.55 + cloud * 0.55);

        vec3 shadowBand = mix(uRootColor, uMidColor, smoothstep(0.0, 0.72, vHeight));
        vec3 sunBand = mix(uMidColor, uPatchColor, smoothstep(0.0, 0.48, vHeight));
        sunBand = mix(sunBand, uTipColor, smoothstep(0.48, 1.0, vHeight));

        vec3 baseCol = mix(shadowBand, sunBand, celLight);

        float gustSheen = smoothstep(0.35, 0.92, vGust) * smoothstep(0.30, 1.0, vHeight);
        baseCol = mix(baseCol, vec3(0.95, 1.0, 0.78), gustSheen * uGustBoost);

        gl_FragColor = vec4(baseCol, 1.0);
      }
    `
  });

  const group = new THREE.Group();
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;

  const terrainNormals = new Float32Array(count * 3);
  const dummy = new THREE.Object3D();
  const eps = 0.25;
  let placed = 0, attempts = 0;

  while (placed < count && attempts < count * 3) {
    attempts++;
    const x = (hash2D(attempts * 1.37, 7.1) - 0.5) * areaW;
    const z = (hash2D(attempts * 2.91, 3.7) - 0.5) * areaD;
    if (excludeHalfW > 0 && Math.abs(x) < excludeHalfW) continue;

    const y = typeof getGroundY === 'function' ? getGroundY(x, z) : 0;
    let nx = 0, ny = 1, nz = 0;
    if (typeof getGroundY === 'function') {
      const hL = getGroundY(x - eps, z), hR = getGroundY(x + eps, z);
      const hD = getGroundY(x, z - eps), hU = getGroundY(x, z + eps);
      const len = Math.hypot(hL - hR, 2 * eps, hD - hU) || 1;
      nx = (hL - hR) / len; ny = (2 * eps) / len; nz = (hD - hU) / len;
    }

    terrainNormals[placed * 3] = nx;
    terrainNormals[placed * 3 + 1] = ny;
    terrainNormals[placed * 3 + 2] = nz;

    const sc = scaleMin + hash2D(attempts * 4.13, 1.9) * (scaleMax - scaleMin);
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, (hash2D(attempts * 5.71, 8.3) - 0.5) * 1.1, 0);
    dummy.scale.set(sc, sc * (0.82 + hash2D(attempts * 3.1, 5.5) * 0.45), sc);
    dummy.updateMatrix();
    mesh.setMatrixAt(placed, dummy.matrix);
    placed++;
  }

  mesh.count = placed;
  mesh.instanceMatrix.needsUpdate = true;
  geometry.setAttribute('aTerrainNormal', new THREE.InstancedBufferAttribute(terrainNormals, 3));
  group.add(mesh);

  const flowerGeo = buildWildflowerGeometry(THREE);
  const flowerMat = new THREE.MeshBasicMaterial({ color: 0xf7fbef, side: THREE.DoubleSide });
  const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, flowerCount);
  let fPlaced = 0, fAttempts = 0;
  while (fPlaced < flowerCount && fAttempts < flowerCount * 3) {
    fAttempts++;
    const x = (hash2D(fAttempts * 3.17, 9.4) - 0.5) * areaW;
    const z = (hash2D(fAttempts * 6.41, 2.2) - 0.5) * areaD;
    if (excludeHalfW > 0 && Math.abs(x) < excludeHalfW) continue;
    const y = (typeof getGroundY === 'function' ? getGroundY(x, z) : 0) + 0.24 + hash2D(fAttempts, 5.1) * 0.24;
    const s = 0.65 + hash2D(fAttempts * 2.3, 8.8) * 0.9;
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, hash2D(fAttempts, 4.7) * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    flowers.setMatrixAt(fPlaced, dummy.matrix);
    fPlaced++;
  }
  flowers.count = fPlaced;
  flowers.instanceMatrix.needsUpdate = true;
  group.add(flowers);

  return {
    mesh: group,
    updateWind(frameIndex) {
      uniforms.uTime.value = (frameIndex / fps) * gustSpeed;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      flowerGeo.dispose();
      flowerMat.dispose();
      cloudMap.dispose();
    }
  };
}
```

</details>

<details>
<summary>View Full Code: Approved <code>ANIME_GRASS_CFG</code> &amp; Matching <code>ANIME_TERRAIN_CFG</code></summary>

```javascript
const ANIME_GRASS_CFG = {
  clump_geometry: {
    blades_per_clump: 9,
    blade_width_m: 0.048,
    blade_height_min_m: 0.42,
    blade_height_max_m: 0.88,
    vertical_segments: 4,
    curve_bend_m: 0.24,
    clump_spread_radius_m: 0.18
  },
  scattering: {
    instance_count: 6500,
    flower_count: 420,
    area_width_m: 22.0,
    area_depth_m: 22.0,
    scale_min: 0.78,
    scale_max: 1.42,
    exclude_path_half_width_m: 0.0
  },
  anime_shading: {
    root_shadow_hex: '#256145',
    mid_meadow_hex: '#5bb83c',
    cloud_patch_light_hex: '#9be64c',
    sunlit_tip_hex: '#d8fa7c',
    cloud_patch_scale: 0.09,
    cel_threshold: 0.46,
    cel_softness: 0.06
  },
  wind_wave: {
    fps: 30,
    gust_speed: 1.65,
    gust_amplitude_m: 0.28,
    gust_wave_frequency: 0.20,
    gust_highlight_boost: 0.32
  }
};

// Terrain underneath MUST share the same Ghibli green palette so grass melts in
const ANIME_TERRAIN_CFG = {
  geometry: {
    width_m: 48.0, depth_m: 48.0, segments_x: 96, segments_z: 96,
    height_scale_m: 6.5, base_offset_y_m: 0.0,
    edge_falloff_enabled: true, edge_falloff_start: 0.72
  },
  biome_splatting: {
    valley_grass_hex: '#5bb83c',
    high_meadow_hex: '#6cc643',
    steep_rock_hex: '#256145',
    peak_snow_or_stone_hex: '#9be64c',
    slope_rock_threshold: 0.78, slope_blend_softness: 0.14,
    snow_height_threshold: 0.74, snow_blend_softness: 0.16
  },
  material: { roughness: 0.94, metalness: 0.0, receive_shadow: true, cast_shadow: true },
  procedural_fallback: { seed: 42, octaves: 4, base_frequency: 0.055, lacunarity: 2.05, gain: 0.48 }
};
```

</details>

</details>

---

<details>
<summary><h2>4. Base Theory &amp; Starting Files (Reference Only — NOT the Final Approved Code)</h2></summary>

> **WARNING FOR FUTURE AGENTS:**
> The 3 files below (`anime-grass-trungduyng-m4kmri55rde---three-js-blueprint.md`, `anime-grass-system-configuration.md`, and the v1 `Three.js Anime Grass Factory`) were **only the starting theory/base** that taught us Normal Transfer + Cloud Patches. They are **NOT** the final production code—their v1 clump settings (`5` radial blades, `0.085 m` wide, `2,400` instances) caused the spiky starfish bug. **Always use Section 3 (v2) for production.**

<details>
<summary>Base File 1: <code>anime-grass-trungduyng-m4kmri55rde---three-js-blueprint.md</code></summary>

```markdown
# ANIME / GHIBLI GRASS TECHNIQUE — M4kMri55rdE -> THREE.JS PIPELINE
1. Separated Clump Meshes (tapered curved 3D blade clumps)
2. Normal Transfer From the Terrain (shades grass as one soft painterly surface)
3. Posterized Cloud-Noise Color/Height Patching (broad sunlit/shadow islands)
4. Rolling Wind-Wave Banding (sweeping gust highlights)
```

</details>

<details>
<summary>Base File 2: <code>anime-grass-system-configuration.md</code> (v1 Base Config — Do NOT Copy)</summary>

```json
{
  "schema_version": "1.0.0",
  "source_video": "https://youtu.be/M4kMri55rdE",
  "clump_geometry": { "blades_per_clump": 5, "blade_width_m": 0.085, "blade_height_min_m": 0.36, "blade_height_max_m": 0.58, "vertical_segments": 3, "curve_bend_m": 0.14, "clump_spread_radius_m": 0.14 },
  "scattering": { "instance_count": 2400, "area_width_m": 22.0, "area_depth_m": 22.0, "scale_min": 0.72, "scale_max": 1.45 },
  "anime_shading": { "root_shadow_hex": "#1d4a46", "mid_meadow_hex": "#3d9444", "cloud_patch_light_hex": "#82d44e", "sunlit_tip_hex": "#c4f26b" }
}
```

</details>

<details>
<summary>Base File 3: v1 <code>Three.js Anime Grass Factory (Normal Transfer + Cloud Patches).js</code> (Superseded by v2)</summary>

```javascript
// Superseded v1 summary: used 5 radial blades (yaw = (b/blades) * 2π), 2400 instances,
// 4-stop #1d4a46 -> #c4f26b blend, and no wildflowers. Replaced by Section 3 (v2).
```

</details>

</details>
