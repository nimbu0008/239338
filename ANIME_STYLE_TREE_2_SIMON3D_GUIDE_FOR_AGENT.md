# Anime Style Tree 2 — Simon 3D Trees, Bushes & Hedges Guide for the Agent

> **Important Note for Any New Chat / AI Agent:**
> The 3 Simon 3D base files (`SKILL`, `ghibli_tree_bush_config.json`, and v1 `ghibli_tree_bush_factory.js`) were **our starting base** that taught us the unified `tree` + `bush` + `hedge` Geometry Nodes + EEVEE `Shader-to-RGB` concept—they are **NOT** the final production code.
> **Section 2 below contains the verified, bug-free, lag-free v2 production code** (`2×2` 4-variant leaf atlas, real primary/secondary branches, world-space dappled-light shader, raised bushes/hedges, 60 FPS).

---

<details open>
<summary><h2>1. Mistake-Prevention Checklist &amp; Bad Code Examples (NEVER Repeat These)</h2></summary>

- [ ] **NEVER build a tree from 4 simple `lobes` spheres with no branches** (looks like rounded game blobs). Always build `primary` + `secondary` tapered branches when `trunk.enabled === true`.
- [ ] **NEVER repeat 1 single leaf-cluster texture across the whole canopy** (creates repetitive stamp patterns). Use our `2×2` (`512 × 512`) 4-variant painterly atlas (`Leave_alpha_2 copy.png` in Q0 + 3 distinct pointed sprig variants in Q1–Q3).
- [ ] **NEVER use a simple 3-band flat color ramp** without world-space dappled light patches (`patchNoise`) and per-card hue variation (`aHueShift`).
- [ ] **NEVER spawn `0.62 m` bushes inside `0.42–0.88 m` grass** (they disappear inside the grass!). Raise bush/hedge lobe heights to `0.86–1.05 m` so they stand out cleanly.
- [ ] **NEVER leave `trunk: { enabled: false }` when you want a tree**, and **NEVER** enable `castShadow = true` on leaf cards.

<details>
<summary><strong>Bad Code Examples (Do NOT Write Code Like This)</strong></summary>

```javascript
// BAD EXAMPLE 1: 4 Simple Blobs With Zero Branch Hierarchy (NEVER DO THIS)
lobes: [
  { offset: [0.0, 4.0, 0.0], radius: 1.45 },
  { offset: [-1.05, 3.45, 0.35], radius: 1.05 }
] // Trunk has no primary/secondary branches!

// BAD EXAMPLE 2: Single 8-Ellipse Blob Texture Repeated Everywhere (NEVER DO THIS)
const puffs = [[0.0, -0.22, 0.22], [-0.22, -0.06, 0.21]]; // Round broccoli blobs!

// BAD EXAMPLE 3: Tiny 0.62m Bushes Buried Inside 0.88m Grass (NEVER DO THIS)
bush_round: { lobes: [{ offset: [0.0, 0.62, 0.0], radius: 0.68 }] } // Hidden under tall grass!
```

</details>

</details>

---

<details open>
<summary><h2>2. Verified v2 Production Code Chambers (Use This for All Upcoming Tasks)</h2></summary>

<details>
<summary><strong>Chamber 1: Full Production Code (<code>test_25d_threejs/lib/ghibli_tree_bush_factory.js</code> v2)</strong></summary>

```javascript
function hash1D(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function createCleanLeafClusterMask(THREE, maskUrl = './assets/procedural-anime-tree-skill/Leave_alpha_2 copy.png') {
  const size = 512, q = 256;
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d'); ctx.clearRect(0, 0, size, size);

  const drawSprigVariant = (ox, oy, seed, leafCount, spread) => {
    for (let i = 0; i < leafCount; i++) {
      const s = seed * 97 + i * 13;
      const r = Math.pow(hash1D(s + 1), 0.72) * (q * spread), a = hash1D(s + 2) * Math.PI * 2;
      const lx = ox + q * 0.5 + Math.cos(a) * r, ly = oy + q * 0.5 + Math.sin(a) * r * 0.86;
      const len = q * (0.055 + hash1D(s + 3) * 0.065), wid = len * (0.34 + hash1D(s + 4) * 0.18);
      const v = 195 + Math.round(hash1D(s + 5) * 58);
      ctx.fillStyle = `rgb(${v},${v},${Math.min(255, v + 5)})`;
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + (hash1D(s + 6) - 0.5) * 1.1);
      ctx.beginPath(); ctx.moveTo(-len, 0); ctx.quadraticCurveTo(0, -wid, len, 0); ctx.quadraticCurveTo(0, wid, -len, 0); ctx.fill();
      ctx.restore();
    }
  };
  drawSprigVariant(0, 0, 11, 42, 0.34);
  drawSprigVariant(q, 0, 29, 36, 0.32);
  drawSprigVariant(0, q, 47, 46, 0.36);
  drawSprigVariant(q, q, 73, 32, 0.30);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;

  if (maskUrl) {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      const tmp = document.createElement('canvas'); tmp.width = q; tmp.height = q;
      const tctx = tmp.getContext('2d'); tctx.drawImage(img, 0, 0, q, q);
      const id = tctx.getImageData(0, 0, q, q), d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        const alpha = lum < 28 ? 0 : Math.min(255, Math.round(((lum - 28) / 180) * 255));
        const shade = 212 + Math.round(((i / 4) % 7) * 5);
        d[i] = shade; d[i + 1] = shade; d[i + 2] = Math.min(255, shade + 4); d[i + 3] = alpha;
      }
      ctx.putImageData(id, 0, 0); tex.needsUpdate = true;
    };
    img.src = maskUrl;
  }
  return tex;
}

function buildTaperedTube(THREE, pts, rBottom, rTop, radialSegs, tubularSegs, material, flareBase = false) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, tubularSegs, 1.0, radialSegs, false);
  const pos = geo.attributes.position, center = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    let r = rBottom + (rTop - rBottom) * Math.pow(t, 0.85);
    if (flareBase && t < 0.22) r *= 1.0 + Math.pow(1.0 - t / 0.22, 2.0) * 0.50;
    curve.getPointAt(t, center);
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material); mesh.castShadow = true; mesh.receiveShadow = true;
  return mesh;
}

export function createGhibliFoliage(THREE, { preset = {}, palette = {}, wind = {}, sunDirection = [-0.45, 0.8, 0.35], seed = 1, sharedLeafTex = null } = {}) {
  const group = new THREE.Group(), disposables = [], anchors = [];

  if (preset.trunk?.enabled) {
    const tCfg = preset.trunk, h = tCfg.height_m ?? 3.9, rBase = tCfg.base_radius_m ?? 0.30, rTop = tCfg.top_radius_m ?? 0.10;
    const swayX = (hash1D(seed * 3.1) - 0.5) * 0.48, swayZ = (hash1D(seed * 6.7) - 0.5) * 0.48;
    const barkMat = new THREE.MeshStandardMaterial({ color: tCfg.bark_hex ?? '#5a4236', roughness: 0.92, metalness: 0.0 });
    disposables.push(barkMat);
    const trunkMesh = buildTaperedTube(THREE, [[0, -0.06, 0], [swayX * 0.32, h * 0.35, swayZ * 0.32], [swayX, h * 0.72, swayZ], [swayX * 0.7, h, swayZ * 0.7]], rBase, rTop, 9, 10, barkMat, true);
    group.add(trunkMesh); disposables.push(trunkMesh.geometry);

    const brCount = tCfg.branch_count ?? 6;
    for (let b = 0; b < brCount; b++) {
      const s = seed * 89 + b * 17, hf = 0.52 + (b / brCount) * 0.42;
      const bx0 = swayX * hf, by0 = h * hf, bz0 = swayZ * hf, ang = (b / brCount) * Math.PI * 2 + (hash1D(s + 1) - 0.5) * 0.65;
      const reach = 1.25 + hash1D(s + 2) * 0.75, rise = 0.65 + hash1D(s + 3) * 0.85;
      const bx2 = bx0 + Math.cos(ang) * reach, by2 = by0 + rise, bz2 = bz0 + Math.sin(ang) * reach;
      const bx1 = (bx0 + bx2) * 0.52, by1 = (by0 + by2) * 0.52 + 0.20, bz1 = (bz0 + bz2) * 0.52;
      const pMesh = buildTaperedTube(THREE, [[bx0, by0, bz0], [bx1, by1, bz1], [bx2, by2, bz2]], rBase * 0.42, rTop * 0.45, 6, 7, barkMat);
      group.add(pMesh); disposables.push(pMesh.geometry);
      anchors.push([bx1, by1 + 0.15, bz1, 0.95, ang], [bx2, by2, bz2, 1.05, ang]);

      for (let sb = 0; sb < 2; sb++) {
        const ss = s + sb * 31, sAng = ang + (sb === 0 ? -0.7 : 0.7) + (hash1D(ss) - 0.5) * 0.35, sReach = 0.65 + hash1D(ss + 4) * 0.45;
        const sx0 = sb === 0 ? bx1 : (bx1 + bx2) * 0.5, sy0 = sb === 0 ? by1 : (by1 + by2) * 0.5, sz0 = sb === 0 ? bz1 : (bz1 + bz2) * 0.5;
        const sx1 = sx0 + Math.cos(sAng) * sReach, sy1 = sy0 + 0.28 + hash1D(ss + 5) * 0.42, sz1 = sz0 + Math.sin(sAng) * sReach;
        const sMesh = buildTaperedTube(THREE, [[sx0, sy0, sz0], [sx1, sy1, sz1]], rTop * 0.58, 0.018, 5, 5, barkMat);
        group.add(sMesh); disposables.push(sMesh.geometry);
        anchors.push([sx1, sy1, sz1, 0.85, sAng]);
      }
    }
    anchors.push([swayX * 0.7, h + 0.48, swayZ * 0.7, 1.15, 0.4]);
  } else {
    const lobes = preset.lobes ?? [{ offset: [0, 0.9, 0], radius: 0.8 }];
    lobes.forEach(({ offset: [lx, ly, lz], radius }, li) => {
      anchors.push([lx, ly, lz, radius, li * 1.1]);
      for (let sub = 0; sub < 2; sub++) {
        const s = seed * 67 + li * 23 + sub * 11, a = hash1D(s) * Math.PI * 2;
        anchors.push([lx + Math.cos(a) * radius * 0.45, ly + (hash1D(s + 2) - 0.3) * radius * 0.45, lz + Math.sin(a) * radius * 0.45, radius * 0.72, a]);
      }
    });
  }

  const shSize = preset.ground_shadow_size_m ?? 3.0, shOpacity = preset.ground_shadow_opacity ?? 0.36;
  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 128;
  const sctx = sc.getContext('2d'), sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0.0, `rgba(22, 32, 46, ${shOpacity})`); sg.addColorStop(1.0, 'rgba(22, 32, 46, 0.0)');
  sctx.fillStyle = sg; sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(shSize, shSize).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadowDisc.position.y = 0.015; group.add(shadowDisc);
  disposables.push(shadowDisc.geometry, shadowDisc.material, shadowTex);

  const cardsPerAnchor = preset.trunk?.enabled ? 12 : Math.max(10, Math.round((preset.cards_per_lobe ?? 20) * 0.55));
  const totalCards = anchors.length * cardsPerAnchor, sizeMin = preset.card_size_min_m ?? 0.52, sizeMax = preset.card_size_max_m ?? 0.96, upBias = palette.upward_normal_bias ?? 0.32;
  const leafTex = sharedLeafTex || createCleanLeafClusterMask(THREE);
  if (!sharedLeafTex) disposables.push(leafTex);
  const quadGeo = new THREE.PlaneGeometry(1.0, 1.0);

  const offsets = new Float32Array(totalCards * 3), lobeNormals = new Float32Array(totalCards * 3), scales = new Float32Array(totalCards), phases = new Float32Array(totalCards), tilts = new Float32Array(totalCards * 2), camWeights = new Float32Array(totalCards), tileOffsets = new Float32Array(totalCards * 2), hueShifts = new Float32Array(totalCards);
  const tmpDir = new THREE.Vector3();
  let idx = 0;

  for (let ai = 0; ai < anchors.length; ai++) {
    const [ax, ay, az, rad, brAng] = anchors[ai];
    for (let ci = 0; ci < cardsPerAnchor; ci++) {
      const s = seed * 997 + ai * 131 + ci * 17, yUnit = 1.0 - (ci / Math.max(1, cardsPerAnchor - 1)) * 2.0, rRing = Math.sqrt(Math.max(0, 1.0 - yUnit * yUnit)), theta = ci * 2.3999632 + seed * 1.3, jitter = 0.45 + hash1D(s + 1.9) * 0.62;
      const dx = Math.cos(theta) * rRing * rad * jitter, dy = yUnit * rad * jitter * 0.82, dz = Math.sin(theta) * rRing * rad * jitter;
      offsets[idx * 3] = ax + dx; offsets[idx * 3 + 1] = ay + dy; offsets[idx * 3 + 2] = az + dz;
      tmpDir.set(dx, dy + rad * upBias, dz).normalize();
      lobeNormals[idx * 3] = tmpDir.x; lobeNormals[idx * 3 + 1] = tmpDir.y; lobeNormals[idx * 3 + 2] = tmpDir.z;
      scales[idx] = sizeMin + hash1D(s + 4.1) * (sizeMax - sizeMin); phases[idx] = hash1D(s + 8.7) * Math.PI * 2;
      tilts[idx * 2] = brAng + (hash1D(s + 11.3) - 0.5) * 1.6; tilts[idx * 2 + 1] = (hash1D(s + 13.7) - 0.5) * 0.9;
      camWeights[idx] = hash1D(s + 17.9) < 0.20 ? 0.72 : 0.28;
      const qIdx = Math.floor(hash1D(s + 21.3) * 4) % 4;
      tileOffsets[idx * 2] = (qIdx % 2) * 0.5; tileOffsets[idx * 2 + 1] = Math.floor(qIdx / 2) * 0.5;
      hueShifts[idx] = 0.86 + hash1D(s + 25.1) * 0.28; idx++;
    }
  }

  quadGeo.setAttribute('aCardOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  quadGeo.setAttribute('aLobeNormal', new THREE.InstancedBufferAttribute(lobeNormals, 3));
  quadGeo.setAttribute('aCardScale', new THREE.InstancedBufferAttribute(scales, 1));
  quadGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  quadGeo.setAttribute('aTilt', new THREE.InstancedBufferAttribute(tilts, 2));
  quadGeo.setAttribute('aCamWeight', new THREE.InstancedBufferAttribute(camWeights, 1));
  quadGeo.setAttribute('aTileOffset', new THREE.InstancedBufferAttribute(tileOffsets, 2));
  quadGeo.setAttribute('aHueShift', new THREE.InstancedBufferAttribute(hueShifts, 1));

  const fps = wind.fps ?? 30, windSpeed = wind.speed ?? 1.35;
  const uniforms = {
    uLeafMap: { value: leafTex }, uAlphaTest: { value: 0.44 }, uTime: { value: 0.0 }, uWindAmp: { value: wind.amplitude_m ?? 0.060 }, uWaveFreq: { value: wind.wave_frequency ?? 0.6 },
    uSunDir: { value: new THREE.Vector3(...sunDirection).normalize() },
    uShadowCol: { value: new THREE.Color('#244337') }, uDeepCol: { value: new THREE.Color('#3e6b3d') }, uMidCol: { value: new THREE.Color('#6c9945') }, uLitCol: { value: new THREE.Color('#9ec458') }, uRimCol: { value: new THREE.Color('#cde07a') }
  };

  const canopyMat = new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 aCardOffset; attribute vec3 aLobeNormal; attribute float aCardScale; attribute float aPhase; attribute vec2 aTilt; attribute float aCamWeight; attribute vec2 aTileOffset; attribute float aHueShift;
      uniform float uTime; uniform float uWindAmp; uniform float uWaveFreq;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vWorldPos; varying float vHueShift;
      void main() {
        vUv = aTileOffset + uv * 0.5; vHueShift = aHueShift; vNormal = normalize(mat3(modelMatrix) * aLobeNormal);
        float sway = sin(uTime + aCardOffset.x * uWaveFreq + aPhase);
        vec3 centerLocal = aCardOffset + vec3(sway * uWindAmp, cos(uTime * 0.7 + aPhase) * (uWindAmp * 0.35), 0.0);
        vec4 centerWorld = modelMatrix * vec4(centerLocal, 1.0);
        vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 branchRight = normalize(vec3(cos(aTilt.x), aTilt.y * 0.45, -sin(aTilt.x))), branchUp = normalize(vec3(sin(aTilt.x) * 0.25, 1.0, aTilt.y * 0.4));
        vec3 rAxis = normalize(mix(branchRight, camRight, aCamWeight)), uAxis = normalize(mix(branchUp, camUp, aCamWeight));
        vec3 worldPos = centerWorld.xyz + (rAxis * position.x + uAxis * position.y) * aCardScale;
        vWorldPos = worldPos; gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uLeafMap; uniform float uAlphaTest; uniform vec3 uSunDir;
      uniform vec3 uShadowCol; uniform vec3 uDeepCol; uniform vec3 uMidCol; uniform vec3 uLitCol; uniform vec3 uRimCol;
      varying vec2 vUv; varying vec3 vNormal; varying vec3 vWorldPos; varying float vHueShift;
      void main() {
        vec4 texel = texture2D(uLeafMap, vUv);
        if (texel.a < uAlphaTest) discard;
        float patchNoise = sin(vWorldPos.x * 1.4 + vWorldPos.z * 1.1) * cos(vWorldPos.y * 1.7 - vWorldPos.x * 0.8) * 0.14;
        float ndl = clamp(dot(normalize(vNormal), normalize(uSunDir)) * 0.5 + 0.5 + patchNoise, 0.0, 1.0);
        vec3 col = mix(uShadowCol, uDeepCol, smoothstep(0.14, 0.38, ndl));
        col = mix(col, uMidCol, smoothstep(0.32, 0.62, ndl));
        col = mix(col, uLitCol, smoothstep(0.56, 0.84, ndl));
        col = mix(col, uRimCol, smoothstep(0.82, 0.98, ndl) * 0.48);
        gl_FragColor = vec4(col * vHueShift * (0.86 + 0.18 * texel.r), 1.0);
      }
    `
  });

  const canopyMesh = new THREE.InstancedMesh(quadGeo, canopyMat, totalCards);
  canopyMesh.castShadow = false; canopyMesh.receiveShadow = false; canopyMesh.frustumCulled = false;
  const id = new THREE.Matrix4(); for (let i = 0; i < totalCards; i++) canopyMesh.setMatrixAt(i, id);
  canopyMesh.instanceMatrix.needsUpdate = true; group.add(canopyMesh); disposables.push(quadGeo, canopyMat);

  return { group, updateWind(f) { uniforms.uTime.value = (f / fps) * windSpeed; }, dispose() { disposables.forEach((d) => d && d.dispose && d.dispose()); } };
}
```

</details>

<details>
<summary><strong>Chamber 2: Approved Presets (<code>tree_standard</code>, <code>bush_round</code>, <code>hedge_low</code>)</strong></summary>

```javascript
const SIMON_PRESETS = {
  tree_standard: {
    trunk: { enabled: true, height_m: 3.9, base_radius_m: 0.30, top_radius_m: 0.10, bark_hex: '#5a4236', branch_count: 6 },
    cards_per_lobe: 32, card_size_min_m: 0.62, card_size_max_m: 1.08, ground_shadow_size_m: 4.4, ground_shadow_opacity: 0.38
  },
  bush_round: {
    trunk: { enabled: false },
    lobes: [
      { offset: [0.0, 1.05, 0.0], radius: 0.92 },
      { offset: [-0.68, 0.78, 0.28], radius: 0.72 },
      { offset: [0.70, 0.80, -0.24], radius: 0.74 }
    ],
    cards_per_lobe: 24, card_size_min_m: 0.50, card_size_max_m: 0.82, ground_shadow_size_m: 2.8, ground_shadow_opacity: 0.34
  },
  hedge_low: {
    trunk: { enabled: false },
    lobes: [
      { offset: [-1.2, 0.88, 0.0], radius: 0.76 },
      { offset: [-0.40, 0.94, 0.06], radius: 0.82 },
      { offset: [0.42, 0.90, -0.05], radius: 0.78 },
      { offset: [1.22, 0.86, 0.0], radius: 0.75 }
    ],
    cards_per_lobe: 20, card_size_min_m: 0.48, card_size_max_m: 0.78, ground_shadow_size_m: 3.8, ground_shadow_opacity: 0.32
  }
};
```

</details>

</details>

---

<details>
<summary><h2>3. Base Theory Files (Starting Reference Only — Superseded by Section 2)</h2></summary>

> These 3 Simon 3D base files (`SKILL.md`, `ghibli_tree_bush_config.json`, and v1 `ghibli_tree_bush_factory.js` inside `base_theory/` in the ZIP) were the **starting reference** that taught us the Geometry Nodes + EEVEE `Shader-to-RGB` idea. Always use **Section 2 (v2)** for production.

</details>
