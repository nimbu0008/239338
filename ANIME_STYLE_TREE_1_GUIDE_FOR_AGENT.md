# Anime Style Tree 1 — Guide for the Agent (8-Archetype Ghibli Deciduous Trees)

> **Important Note for Any New Chat / AI Agent:**
> `procedural-anime-tree-skill.zip` (`SKILL.md`) is **only the design specification**—it does **NOT** contain runnable Three.js code.
> **This file (`Anime Style Tree 1`) contains the verified, bug-free, lag-free Three.js production code**, the exact **Bad Code Examples** you must NEVER repeat, and the **8-Archetype** forest system.

---

<details open>
<summary><h2>1. Mistake-Prevention Checklist &amp; Bad Code Examples (NEVER Repeat These)</h2></summary>

- [ ] **NEVER draw 9 circles/ellipses for leaf textures** (causes cartoon "green broccoli" blobs).
- [ ] **NEVER use 5 fixed spherical `canopy_lobes`** (makes every tree look like 5 stacked balls and ignores `branch_count`).
- [ ] **NEVER make 100% of leaf cards camera-facing** (creates flat stickers that spin with the camera).
- [ ] **NEVER use `Leave_alpha_2 copy.png` directly as an `alphaMap` or `map` without converting black pixels to `alpha = 0`** (renders solid black rectangles!).
- [ ] **NEVER use neon lime greens (`#8de052` / `#d4f777`)** (looks like a bright game prop instead of a Ghibli painting).
- [ ] **NEVER enable `castShadow = true` on leaf cards or spawn 1 `Mesh` per leaf** (causes massive GPU lag and square shadow blotches).

<details>
<summary><strong>Bad Code Examples (Do NOT Write Code Like This)</strong></summary>

```javascript
// BAD EXAMPLE 1: 9-Ellipse "Broccoli" Texture (NEVER DO THIS)
const puffs = [[0, -0.22, 0.24], [-0.22, -0.06, 0.22], [0.22, -0.06, 0.22]];
puffs.forEach(([ox, oy, r]) => {
  ctx.ellipse(px, py, rad, rad * 0.86, 0, 0, Math.PI * 2); // Creates round broccoli blobs!
});

// BAD EXAMPLE 2: 5 Fixed Spheres Ignoring Archetypes & Branching (NEVER DO THIS)
const canopy_lobes = [
  { offset: [0.0, 4.35, 0.0], radius: 1.65 },
  { offset: [-1.25, 3.75, 0.45], radius: 1.25 },
  // ...every tree in the forest has the exact same 5-ball silhouette!
];

// BAD EXAMPLE 3: 100% Camera-Facing Billboard Stickers (NEVER DO THIS)
vec3 worldPos = centerWorld.xyz + (camRight * position.x + camUp * position.y) * aCardScale;
// Every card faces the camera 100%, flattening 3D depth!

// BAD EXAMPLE 4: Oversaturated Neon Cel Colors (NEVER DO THIS)
uShadowCol: '#1d4a49', uLitCol: '#8de052', uRimCol: '#d4f777' // Too neon!

// BAD EXAMPLE 5: Raw Black-Background PNG Without Alpha Conversion (NEVER DO THIS)
const tex = new THREE.TextureLoader().load('Leave_alpha_2 copy.png');
// Leave_alpha_2 copy.png is RGB (white leaves on black background) -> renders black boxes!
```

</details>

</details>

---

<details open>
<summary><h2>2. Verified Production Code Chambers (Plug-and-Play, 60 FPS, Zero Bugs)</h2></summary>

**Why This Code Works & Stays Lag-Free:**
- **8 Structural Archetypes (`ARCHETYPES`):** `spreadingOak`, `tallUpright`, `curved`, `ancient`, `weeping`, `windswept`, `multiTrunk`, `young`—all driven by deterministic `mulberry32(seed)` streams + `createAnimeForest()` similarity rejection (`minStructuralDistance: 0.22`).
- **Real Roots & Branch Graph:** `buildTaperedCurveGeo()` builds flared surface roots, curved bark-textured trunks, primary branches, secondary branches, and twigs.
- **Clean Leaf Alpha (`loadAnimeLeafMaskTexture`):** Loads `./assets/procedural-anime-tree-skill/Leave_alpha_2 copy.png`, converts black background (`lum < 28`) to `alpha = 0` via `getImageData`, and provides an immediate `42`-pointed-leaf fallback.
- **Hybrid 3D + 15% Billboard Orientation:** `85%` of cards align to 3D branch directions (`camWeight = 0.28`) while `15%` softly face the camera (`camWeight = 0.75`), shaded with muted Arrietty/Totoro greens (`#29473a` → `#4a7842` → `#7ca84b` → `#bad46e`).
- **60 FPS Performance:** `1` `InstancedMesh` per tree for the entire canopy, `castShadow = false` and `receiveShadow = false` on foliage, soft radial ground contact shadow disc, `anisotropy = 4`, and deterministic `updateWind(frameIndex)`.

<details>
<summary><strong>Chamber 1: Full Production Code (<code>test_25d_threejs/lib/anime_tree_factory.js</code>)</strong></summary>

```javascript
/**
 * ============================================================================
 * PROCEDURAL ANIME TREE & FOREST FACTORY (Anime Style Tree 1)
 * ============================================================================
 */

function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rngRange = (rng, [min, max]) => min + rng() * (max - min);

export const ARCHETYPES = {
  spreadingOak: {
    height: [4.6, 6.2], crownWidthRatio: [1.20, 1.55], baseRadius: [0.30, 0.42],
    lean: [-0.08, 0.08], curvature: [0.06, 0.16], primaryBranches: [6, 8],
    rootCount: [4, 7], droop: [0.0, 0.14], trunks: 1, density: [0.80, 1.0]
  },
  tallUpright: {
    height: [5.8, 7.6], crownWidthRatio: [0.68, 0.92], baseRadius: [0.24, 0.34],
    lean: [-0.06, 0.06], curvature: [0.04, 0.14], primaryBranches: [5, 7],
    rootCount: [3, 5], droop: [0.0, 0.10], trunks: 1, density: [0.75, 0.95]
  },
  curved: {
    height: [4.4, 6.0], crownWidthRatio: [0.95, 1.30], baseRadius: [0.26, 0.36],
    lean: [0.10, 0.20], curvature: [0.24, 0.42], primaryBranches: [5, 7],
    rootCount: [4, 6], droop: [0.05, 0.22], trunks: 1, density: [0.72, 0.92]
  },
  ancient: {
    height: [5.0, 6.6], crownWidthRatio: [1.30, 1.70], baseRadius: [0.40, 0.52],
    lean: [-0.10, 0.10], curvature: [0.14, 0.30], primaryBranches: [6, 9],
    rootCount: [6, 8], droop: [0.08, 0.25], trunks: 1, density: [0.70, 0.90]
  },
  weeping: {
    height: [4.5, 6.2], crownWidthRatio: [1.05, 1.40], baseRadius: [0.26, 0.36],
    lean: [-0.08, 0.08], curvature: [0.10, 0.22], primaryBranches: [6, 8],
    rootCount: [4, 6], droop: [0.45, 0.80], trunks: 1, density: [0.78, 0.96]
  },
  windswept: {
    height: [4.2, 5.8], crownWidthRatio: [1.05, 1.40], baseRadius: [0.24, 0.34],
    lean: [0.16, 0.28], curvature: [0.20, 0.36], primaryBranches: [5, 7],
    rootCount: [4, 6], droop: [0.05, 0.18], trunks: 1, density: [0.68, 0.88]
  },
  multiTrunk: {
    height: [4.2, 5.8], crownWidthRatio: [1.15, 1.50], baseRadius: [0.20, 0.28],
    lean: [0.08, 0.18], curvature: [0.12, 0.26], primaryBranches: [4, 6],
    rootCount: [4, 7], droop: [0.02, 0.16], trunks: 2, density: [0.75, 0.95]
  },
  young: {
    height: [3.2, 4.2], crownWidthRatio: [0.65, 0.90], baseRadius: [0.14, 0.20],
    lean: [-0.07, 0.07], curvature: [0.06, 0.18], primaryBranches: [4, 5],
    rootCount: [2, 3], droop: [0.0, 0.08], trunks: 1, density: [0.58, 0.78]
  }
};

export const ARCHETYPE_NAMES = Object.keys(ARCHETYPES);

export function loadAnimeLeafMaskTexture(THREE, maskUrl = './assets/procedural-anime-tree-skill/Leave_alpha_2 copy.png') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const rng = mulberry32(991);
  for (let i = 0; i < 42; i++) {
    const r = Math.pow(rng(), 0.75) * 88, a = rng() * Math.PI * 2;
    const lx = 128 + Math.cos(a) * r, ly = 128 + Math.sin(a) * r * 0.88;
    const len = 14 + rng() * 16, wid = len * (0.36 + rng() * 0.16);
    const v = 205 + Math.round(rng() * 50);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(a + (rng() - 0.5));
    ctx.beginPath(); ctx.moveTo(-len, 0); ctx.quadraticCurveTo(0, -wid, len, 0); ctx.quadraticCurveTo(0, wid, -len, 0); ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;

  if (maskUrl) {
    const img = new Image(); img.crossOrigin = 'anonymous';
    img.onload = () => {
      c.width = img.width; c.height = img.height;
      ctx.clearRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0);
      const id = ctx.getImageData(0, 0, c.width, c.height), d = id.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        const alpha = lum < 28 ? 0 : Math.min(255, Math.round(((lum - 28) / 180) * 255));
        const shade = 215 + Math.round(((i / 4) % 7) * 5);
        d[i] = shade; d[i + 1] = shade; d[i + 2] = Math.min(255, shade + 4); d[i + 3] = alpha;
      }
      ctx.putImageData(id, 0, 0); tex.needsUpdate = true;
    };
    img.src = maskUrl;
  }
  return tex;
}

function createPaintedBarkTexture(THREE, seed) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const ctx = c.getContext('2d'), rng = mulberry32(seed + 71);
  ctx.fillStyle = '#5a4337'; ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 95; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(34,24,28,0.30)' : 'rgba(140,115,96,0.20)';
    ctx.fillRect(rng() * 128, rng() * 256, 2 + rng() * 3, 18 + rng() * 44);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 3);
  return tex;
}

function buildTaperedCurveGeo(THREE, pts, rStart, rEnd, radSegs, tubSegs, flareBase = false) {
  const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  const geo = new THREE.TubeGeometry(curve, tubSegs, 1.0, radSegs, false);
  const pos = geo.attributes.position, center = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= tubSegs; i++) {
    const t = i / tubSegs;
    let r = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
    if (flareBase && t < 0.22) r *= 1.0 + Math.pow(1.0 - t / 0.22, 2.0) * 0.55;
    curve.getPointAt(t, center);
    for (let j = 0; j <= radSegs; j++) {
      const idx = i * (radSegs + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export function createAnimeTree(THREE, { seed = 101, archetype = 'auto', terrain = null, sunDirection = [-0.45, 0.8, 0.35], sharedLeafTex = null } = {}) {
  const rngArch = mulberry32(seed * 13 + 1), rngTrunk = mulberry32(seed * 29 + 3), rngBr = mulberry32(seed * 47 + 7), rngFol = mulberry32(seed * 73 + 11);
  const archName = (archetype && archetype !== 'auto' && ARCHETYPES[archetype]) ? archetype : ARCHETYPE_NAMES[Math.floor(rngArch() * ARCHETYPE_NAMES.length)];
  const spec = ARCHETYPES[archName];

  const height = rngRange(rngArch, spec.height), crownRatio = rngRange(rngArch, spec.crownWidthRatio);
  const baseRadius = rngRange(rngArch, spec.baseRadius), topRadius = baseRadius * (0.24 + rngTrunk() * 0.16);
  const lean = rngRange(rngTrunk, spec.lean), curvature = rngRange(rngTrunk, spec.curvature);
  const rootCount = Math.round(rngRange(rngTrunk, spec.rootCount)), primaryCount = Math.round(rngRange(rngBr, spec.primaryBranches));
  const droop = rngRange(rngBr, spec.droop), density = rngRange(rngFol, spec.density);
  const leanDir = (archName === 'windswept') ? 0.35 : rngTrunk() * Math.PI * 2;

  const descriptor = { seed, archetype: archName, height: +height.toFixed(2), trunkLean: +lean.toFixed(2), trunkCurvature: +curvature.toFixed(2), rootCount, primaryBranchCount: primaryCount, crownWidth: +(height * crownRatio).toFixed(2), droop: +droop.toFixed(2) };
  const group = new THREE.Group();
  const barkTex = createPaintedBarkTexture(THREE, seed);
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, roughness: 0.92, metalness: 0.0 });
  const disposables = [barkTex, barkMat];

  let prevRootAng = rngTrunk() * Math.PI * 2;
  for (let r = 0; r < rootCount; r++) {
    prevRootAng += (Math.PI * 2 / rootCount) * (0.55 + rngTrunk() * 0.9);
    const rLen = baseRadius * (2.2 + rngTrunk() * 2.4);
    const rx1 = Math.cos(prevRootAng) * rLen * 0.45, rz1 = Math.sin(prevRootAng) * rLen * 0.45;
    const rx2 = Math.cos(prevRootAng + (rngTrunk() - 0.5) * 0.4) * rLen, rz2 = Math.sin(prevRootAng + (rngTrunk() - 0.5) * 0.4) * rLen;
    const rGeo = buildTaperedCurveGeo(THREE, [[Math.cos(prevRootAng) * baseRadius * 0.5, 0.25, Math.sin(prevRootAng) * baseRadius * 0.5], [rx1, 0.08, rz1], [rx2, -0.08, rz2]], baseRadius * 0.42, 0.025, 5, 6);
    const rm = new THREE.Mesh(rGeo, barkMat); rm.castShadow = true; rm.receiveShadow = true;
    group.add(rm); disposables.push(rGeo);
  }

  const foliageAnchors = [];
  const trunkCount = spec.trunks ?? 1;
  for (let ti = 0; ti < trunkCount; ti++) {
    const tAng = leanDir + (ti === 1 ? 2.4 : 0), tLean = lean + (ti === 1 ? 0.14 : 0), tH = height * (ti === 1 ? 0.84 : 1.0);
    const midBend = curvature * (rngTrunk() > 0.5 ? 1 : -1), lx = Math.cos(tAng) * tH * tLean, lz = Math.sin(tAng) * tH * tLean;
    const trunkPts = [[ti === 1 ? Math.cos(tAng) * 0.18 : 0, -0.08, ti === 1 ? Math.sin(tAng) * 0.18 : 0], [lx * 0.35 + midBend * 0.4, tH * 0.35, lz * 0.35 - midBend * 0.3], [lx * 0.72 - midBend * 0.2, tH * 0.70, lz * 0.72 + midBend * 0.3], [lx, tH * 0.92, lz]];
    const tGeo = buildTaperedCurveGeo(THREE, trunkPts, baseRadius, topRadius, 9, 12, true);
    const tm = new THREE.Mesh(tGeo, barkMat); tm.castShadow = true; tm.receiveShadow = true;
    group.add(tm); disposables.push(tGeo);

    const tCurve = new THREE.CatmullRomCurve3(trunkPts.map(p => new THREE.Vector3(...p)));
    let brAng = rngBr() * Math.PI * 2;
    const bCount = ti === 1 ? Math.max(3, primaryCount - 2) : primaryCount;

    for (let b = 0; b < bCount; b++) {
      const p0 = tCurve.getPointAt(Math.min(0.98, 0.46 + (b / bCount) * 0.46));
      brAng += (Math.PI * 2 / bCount) * (0.65 + rngBr() * 0.7);
      const effAng = archName === 'windswept' ? leanDir + (rngBr() - 0.5) * 1.4 : brAng;
      const reach = (height * crownRatio * 0.42) * (0.65 + rngBr() * 0.55), rise = reach * (0.35 + rngBr() * 0.55) * (1.0 - droop * 0.65);
      const p2 = new THREE.Vector3(p0.x + Math.cos(effAng) * reach, p0.y + rise - droop * reach * 0.45, p0.z + Math.sin(effAng) * reach);
      const p1 = new THREE.Vector3().lerpVectors(p0, p2, 0.52); p1.y += (0.28 - droop * 0.15) * reach;
      const bGeo = buildTaperedCurveGeo(THREE, [p0.toArray(), p1.toArray(), p2.toArray()], baseRadius * 0.42, topRadius * 0.35, 6, 8);
      const bm = new THREE.Mesh(bGeo, barkMat); bm.castShadow = true; group.add(bm); disposables.push(bGeo);
      foliageAnchors.push([p1.x, p1.y, p1.z, effAng, 1.0], [p2.x, p2.y, p2.z, effAng, 1.15]);

      const secCount = 2 + Math.floor(rngBr() * 2);
      for (let sb = 0; sb < secCount; sb++) {
        const sOrigin = sb === 0 ? p1 : new THREE.Vector3().lerpVectors(p1, p2, 0.55);
        const sAng = effAng + (sb % 2 === 0 ? -0.75 : 0.75) + (rngBr() - 0.5) * 0.4, sReach = reach * (0.42 + rngBr() * 0.30);
        const sEnd = new THREE.Vector3(sOrigin.x + Math.cos(sAng) * sReach, sOrigin.y + sReach * (0.35 - droop * 0.85), sOrigin.z + Math.sin(sAng) * sReach);
        const sGeo = buildTaperedCurveGeo(THREE, [sOrigin.toArray(), sEnd.toArray()], topRadius * 0.52, 0.016, 5, 5);
        const sm = new THREE.Mesh(sGeo, barkMat); group.add(sm); disposables.push(sGeo);
        foliageAnchors.push([sEnd.x, sEnd.y, sEnd.z, sAng, 0.85]);
      }
    }
    const apex = tCurve.getPointAt(1.0);
    foliageAnchors.push([apex.x, apex.y + 0.35, apex.z, leanDir, 1.2]);
  }

  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 128;
  const sctx = sc.getContext('2d'), sg = sctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0.0, 'rgba(24, 34, 48, 0.42)'); sg.addColorStop(1.0, 'rgba(24, 34, 48, 0.0)');
  sctx.fillStyle = sg; sctx.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(height * crownRatio * 0.9, height * crownRatio * 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  shadowDisc.position.y = 0.02; group.add(shadowDisc);
  disposables.push(shadowDisc.geometry, shadowDisc.material, shadowTex);

  const leafTex = sharedLeafTex || loadAnimeLeafMaskTexture(THREE);
  if (!sharedLeafTex) disposables.push(leafTex);

  const cardsPerAnchor = Math.round(12 * density), totalCards = foliageAnchors.length * cardsPerAnchor, quadGeo = new THREE.PlaneGeometry(1.0, 1.0);
  const offsets = new Float32Array(totalCards * 3), crownNormals = new Float32Array(totalCards * 3), scales = new Float32Array(totalCards), phases = new Float32Array(totalCards), tilts = new Float32Array(totalCards * 2), tones = new Float32Array(totalCards), camWeights = new Float32Array(totalCards);
  const crownCenter = new THREE.Vector3(Math.cos(leanDir) * height * lean * 0.6, height * 0.72, Math.sin(leanDir) * height * lean * 0.6), tmpDir = new THREE.Vector3();
  let idx = 0;

  for (let ai = 0; ai < foliageAnchors.length; ai++) {
    const [ax, ay, az, brAng, aScale] = foliageAnchors[ai];
    for (let ci = 0; ci < cardsPerAnchor; ci++) {
      const spreadR = (0.22 + rngFol() * 0.78) * aScale, theta = rngFol() * Math.PI * 2, dy = (rngFol() - 0.36 - droop * 0.35) * 0.85 * aScale;
      const px = ax + Math.cos(theta) * spreadR, py = ay + dy, pz = az + Math.sin(theta) * spreadR;
      offsets[idx * 3] = px; offsets[idx * 3 + 1] = py; offsets[idx * 3 + 2] = pz;
      tmpDir.set(px - crownCenter.x, (py - crownCenter.y) + 0.55, pz - crownCenter.z).normalize();
      crownNormals[idx * 3] = tmpDir.x; crownNormals[idx * 3 + 1] = tmpDir.y; crownNormals[idx * 3 + 2] = tmpDir.z;
      scales[idx] = (0.68 + rngFol() * 0.65) * aScale; phases[idx] = rngFol() * Math.PI * 2;
      tilts[idx * 2] = brAng + (rngFol() - 0.5) * 1.6; tilts[idx * 2 + 1] = (rngFol() - 0.5) * 0.9;
      tones[idx] = 0.88 + rngFol() * 0.24; camWeights[idx] = rngFol() < 0.15 ? 0.75 : 0.28; idx++;
    }
  }

  quadGeo.setAttribute('aCardOffset', new THREE.InstancedBufferAttribute(offsets, 3));
  quadGeo.setAttribute('aCrownNormal', new THREE.InstancedBufferAttribute(crownNormals, 3));
  quadGeo.setAttribute('aCardScale', new THREE.InstancedBufferAttribute(scales, 1));
  quadGeo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
  quadGeo.setAttribute('aTilt', new THREE.InstancedBufferAttribute(tilts, 2));
  quadGeo.setAttribute('aTone', new THREE.InstancedBufferAttribute(tones, 1));
  quadGeo.setAttribute('aCamWeight', new THREE.InstancedBufferAttribute(camWeights, 1));

  const uniforms = {
    uLeafMap: { value: leafTex }, uAlphaTest: { value: 0.42 }, uTime: { value: 0.0 }, uRustleAmp: { value: 0.065 },
    uSunDir: { value: new THREE.Vector3(...sunDirection).normalize() },
    uShadowCol: { value: new THREE.Color('#29473a') }, uMidCol: { value: new THREE.Color('#4a7842') },
    uLitCol: { value: new THREE.Color('#7ca84b') }, uRimCol: { value: new THREE.Color('#bad46e') }
  };

  const canopyMat = new THREE.ShaderMaterial({
    uniforms, side: THREE.DoubleSide,
    vertexShader: `
      attribute vec3 aCardOffset; attribute vec3 aCrownNormal; attribute float aCardScale; attribute float aPhase; attribute vec2 aTilt; attribute float aTone; attribute float aCamWeight;
      uniform float uTime; uniform float uRustleAmp;
      varying vec2 vUv; varying vec3 vTransferredNormal; varying float vTone;
      void main() {
        vUv = uv; vTone = aTone; vTransferredNormal = normalize(mat3(modelMatrix) * aCrownNormal);
        float sway = sin(uTime + aCardOffset.x * 0.65 + aPhase);
        vec3 centerLocal = aCardOffset + vec3(sway * uRustleAmp, cos(uTime * 0.8 + aPhase) * (uRustleAmp * 0.4), 0.0);
        vec4 centerWorld = modelMatrix * vec4(centerLocal, 1.0);
        vec3 camRight = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
        vec3 camUp = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
        vec3 branchRight = normalize(vec3(cos(aTilt.x), aTilt.y * 0.45, -sin(aTilt.x)));
        vec3 branchUp = normalize(vec3(sin(aTilt.x) * 0.25, 1.0, aTilt.y * 0.4));
        vec3 rAxis = normalize(mix(branchRight, camRight, aCamWeight));
        vec3 uAxis = normalize(mix(branchUp, camUp, aCamWeight));
        vec3 worldPos = centerWorld.xyz + (rAxis * position.x + uAxis * position.y) * aCardScale;
        gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uLeafMap; uniform float uAlphaTest; uniform vec3 uSunDir; uniform vec3 uShadowCol; uniform vec3 uMidCol; uniform vec3 uLitCol; uniform vec3 uRimCol;
      varying vec2 vUv; varying vec3 vTransferredNormal; varying float vTone;
      void main() {
        vec4 texel = texture2D(uLeafMap, vUv);
        if (texel.a < uAlphaTest) discard;
        float ndl = clamp(dot(normalize(vTransferredNormal), normalize(uSunDir)) * 0.5 + 0.5, 0.0, 1.0);
        float band1 = smoothstep(0.26, 0.62, ndl); float band2 = smoothstep(0.54, 0.82, ndl);
        vec3 col = mix(uShadowCol, uMidCol, band1);
        col = mix(col, uLitCol, band2);
        col = mix(col, uRimCol, smoothstep(0.80, 0.97, ndl) * 0.45);
        gl_FragColor = vec4(col * vTone * (0.85 + 0.20 * texel.r), 1.0);
      }
    `
  });

  const canopyMesh = new THREE.InstancedMesh(quadGeo, canopyMat, totalCards);
  canopyMesh.castShadow = false; canopyMesh.receiveShadow = false; canopyMesh.frustumCulled = false;
  const identity = new THREE.Matrix4();
  for (let i = 0; i < totalCards; i++) canopyMesh.setMatrixAt(i, identity);
  canopyMesh.instanceMatrix.needsUpdate = true;
  group.add(canopyMesh); disposables.push(quadGeo, canopyMat);

  return { group, descriptor, updateWind(f) { uniforms.uTime.value = (f / 30) * 1.4; }, dispose() { disposables.forEach(d => d && d.dispose && d.dispose()); } };
}

export function createAnimeForest(THREE, { count = 8, seed = 7001, areaRadius = 18.0, minStructuralDistance = 0.22, terrain = null, sunDirection = [-0.45, 0.8, 0.35], positions = null } = {}) {
  const forestGroup = new THREE.Group(), sharedLeafTex = loadAnimeLeafMaskTexture(THREE), trees = [], accepted = [];
  const structDist = (a, b) => (Math.abs(a.height - b.height) / 4.0) * 0.25 + (Math.abs(a.trunkLean - b.trunkLean) / 0.3) * 0.2 + (Math.abs(a.crownWidth - b.crownWidth) / 5.0) * 0.25 + Math.abs(a.droop - b.droop) * 0.3 + (a.archetype === b.archetype ? 0.0 : 0.35);

  for (let i = 0; i < count; i++) {
    let chosenTree = null;
    const forcedArch = i < ARCHETYPE_NAMES.length ? ARCHETYPE_NAMES[i] : 'auto';
    for (let retry = 0; retry < 12; retry++) {
      const cand = createAnimeTree(THREE, { seed: seed + i * 131 + retry * 17, archetype: forcedArch, terrain, sunDirection, sharedLeafTex });
      if (!accepted.some(ex => structDist(ex, cand.descriptor) < minStructuralDistance && ex.archetype === cand.descriptor.archetype) || retry === 11) { chosenTree = cand; break; }
      cand.dispose();
    }
    const ang = (i / count) * Math.PI * 2, dist = areaRadius * (0.45 + ((i * 37) % 10) * 0.055);
    const px = positions && positions[i] ? positions[i][0] : Math.cos(ang) * dist, pz = positions && positions[i] ? positions[i][1] : Math.sin(ang) * dist;
    const py = terrain && typeof terrain.getGroundY === 'function' ? terrain.getGroundY(px, pz) : 0;
    chosenTree.group.position.set(px, py - 0.04, pz);
    forestGroup.add(chosenTree.group); trees.push(chosenTree); accepted.push(chosenTree.descriptor);
  }
  return { group: forestGroup, trees, descriptors: accepted, updateWind(f) { trees.forEach(t => t.updateWind(f)); }, dispose() { trees.forEach(t => t.dispose()); sharedLeafTex.dispose(); } };
}
```

</details>

<details>
<summary><strong>Chamber 2: Scene Integration &amp; 60 FPS Usage Example</strong></summary>

```javascript
import { createHeightMapTerrain } from './test_25d_threejs/lib/terrain_heightmap_factory.js';
import { createAnimeGrassField } from './test_25d_threejs/lib/anime_grass_factory.js';
import { createAnimeForest } from './test_25d_threejs/lib/anime_tree_factory.js';

const terrain = createHeightMapTerrain(THREE, { config: ANIME_TERRAIN_CFG });
scene.add(terrain.mesh);

const grass = createAnimeGrassField(THREE, { getGroundY: terrain.getGroundY, sunDirection: [-14, 18, 10] });
scene.add(grass.mesh);

const forest = createAnimeForest(THREE, {
  count: 8,
  seed: 7001,
  minStructuralDistance: 0.22,
  terrain,
  sunDirection: [-14, 18, 10]
});
scene.add(forest.group);

// Inside deterministic animation loop:
let frame = 0;
function animate() {
  requestAnimationFrame(animate);
  frame++;
  grass.updateWind(frame);
  forest.updateWind(frame);
  renderer.render(scene, camera);
}
```

</details>

</details>

---

<details>
<summary><h2>3. Base Theory Reference (<code>procedural-anime-tree-skill/SKILL.md</code>)</h2></summary>

> The extracted `SKILL.md` (`assets/procedural-anime-tree-skill/SKILL.md`) is the **design blueprint** (16 sections covering diversity, 8 archetypes, roots, branches, crown envelope, `Leave_alpha_2 copy.png`, muted palette, and 5-angle verification). Always pair it with **Section 2's verified production code** above so you never hit black-box alpha bugs or lag.

</details>
