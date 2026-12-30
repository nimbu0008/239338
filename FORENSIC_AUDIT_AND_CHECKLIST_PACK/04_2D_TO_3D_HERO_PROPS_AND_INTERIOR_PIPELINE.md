# 04 — 2D-to-3D Hero Props & Interior Relief Pipeline Audit

**Covers Timestamps:** `0:00`, `0:01`, `0:07`, `0:12`, `0:24`, `0:26`, `0:42`, `0:46`  
**Related Files:** [00_MASTER_INDEX_AND_MANIFEST.md](./00_MASTER_INDEX_AND_MANIFEST.md) · [2D_TO_3D_BUILDINGS_INTERIORS_GUIDE_FOR_AGENT.md](file:///C:/Users/Acer/Desktop/RICKS%20CLIP%20MATTERIAL/2D_TO_3D_BUILDINGS_INTERIORS_GUIDE_FOR_AGENT.md)

---

## 1. Direct Answer: Why Did the Agent Use Low-Poly Code Instead of 2D-to-3D Conversion?

**Nothing in the engine blocked 2D-to-3D conversion.** The exact same project ALREADY used `createProjectionMappedWorld` and 2D-to-3D height/normal/displacement maps successfully on the apartment blocks and timber shop!

The agent skipped 2D-to-3D conversion on hero props for **three bad engineering reasons**:
1. **Speed Shortcut:** Writing `new THREE.BoxGeometry(...)` or `new THREE.SphereGeometry(...)` took 3 lines of JS instead of generating/preparing a crisp painted 2D hero texture + alpha cutout + height/normal displacement map.
2. **No Hard Asset Gate:** There was no automated checklist rejecting raw primitive meshes (`LatheGeometry`, `SphereGeometry`, `BoxGeometry`, `CylinderGeometry`) on featured story props.
3. **False Assumption About Interiors:** The Vault shell used one unlit `vault_interior_2d.png` box (`unlit: true`) while placing **raw primitive 3D stand-ins** (clock cylinder, un-textured golden egg sphere, flat blue carpet) on top of it — creating a harsh quality mismatch with real illustrated depth.

> **Direct answer to your question:** YES — converting a crisp painted 2D image into a 2.5D/3D relief asset (albedo + alpha cutout + height/displacement map + normal map + matching scene lighting) delivers **dramatically richer detail, faster build time, and far fewer credits/tokens** than hand-coding dozens of low-poly Three.js primitives.

---

## 2. Exact Primitive Shortcuts Caught in `world_25d_assets.js` & `crazy_60s_short.html`

| Timestamp | Asset | Exact Wrong Code Location | What Was Actually Rendered | Required 2D-to-3D Pipeline Fix |
| :--- | :--- | :--- | :--- | :--- |
| `0:00`, `0:01`, `0:24` | Ancient Dragon Jar & 4 Dragons | `world_25d_assets.js` lines `336–418` | Flat grey `pewterMat = { color: '#6b7280' }` `LatheGeometry` + **`BoxGeometry` dragon heads** + **`SphereGeometry` toads** | Paint/generate high-res **textured dragon jar sheet + carved dragon relief sprite/normal/displacement map** extruded onto curved cylindrical segments so all 4 dragons pop out with real carved brass/bronze depth and shadow. |
| `0:00`, `0:26` | Floating Golden Ball | `world_25d_assets.js` line `409` | Raw un-textured `SphereGeometry(0.075)` floating in mid-air with uniform `goldMat` | Use an ornate metallic albedo + roughness + normal/bump map + subtle hanging chain/energy cradle or clear physical mount inside dragon jaws — NEVER leave an un-textured floating ball. |
| `0:07` | Vault Wall, Clock, Carpet, Pedestal, Golden Egg | `world_25d_assets.js` lines `656–712` | Flat `unlit: true` shell box, **`MeshBasicMaterial` clock face**, flat blue carpet, **primitive `SphereGeometry` golden egg** with zero reflection/shadow/relief | Combine old + new 2D-to-3D conversion: project rich hand-painted wall/carpet/ceiling texture WITH baked ambient occlusion + real bump/normal maps + `PMREM` environment reflections on the golden egg + cast shadows on the stone pedestal. |
| `0:12` | Flying Coins | `crazy_60s_short.html` line `408` | Plain flat `CylinderGeometry(0.12, 0.12, 0.04, 12)` with solid `#facc15` | Double-sided **painted coin albedo + stamped emblem bump/normal map** (dragon/crown crest, beveled rim highlight, specular metallic sheen). |
| `0:24` | Pickaxe / Hammer | `ricks_puppet_cast_engine.js` line `498` | Primitive 4-line Canvas2D rectangle + triangle | Crisp painted 2D cutout sprite (`wood grain handle + hammered iron head + specular edge + dark plum variable outline`) OR 2D-to-3D height-extruded prop. |
| `0:42` | Storm Oil Tin / Bottle | `world_25d_assets.js` line `533` | Simple `BoxGeometry` with basic Canvas2D font `'STORM OIL'` | Vintage illustrated bottle/tin **cutout + normal map + metallic edge wear** matching reference `Storm Oil` art. |
| `0:46` | Galleon & Pirate Ship | `world_25d_assets.js` lines `437–518` | Deformed `BoxGeometry` hull (`hull = BoxGeometry(3.8, 1.8, 9.8)`) with sparse props and rigid sails | High-detail planked timber 2D-to-3D hull side relief, carved figurehead, rope rigging, railings, animated wind sails, and layered deck clutter (barrels, life rings, lanterns, cannon ports). |

---

## 3. Wrong Code vs. Corrected Hybrid 2D-to-3D Pattern

### Wrong (`world_25d_assets.js` lines 399–410)
```javascript
// WRONG: Boxy primitive dragons and untextured sphere ball
const headBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.20, 0.26), goldMat);
const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.24), goldMat);
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), goldMat);
```

### Corrected (Hybrid 2D-to-3D Relief + Displacement + Environment Reflection)
```javascript
// CORRECT: Subdivided relief plane/shell driven by painted 2D art + depth/normal map
function createReliefHeroProp(THREE, { colorUrl, normalUrl, dispUrl, width, height, depthScale = 0.22 }) {
  const loader = new THREE.TextureLoader();
  const map = loader.load(colorUrl); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const normalMap = loader.load(normalUrl);
  const displacementMap = loader.load(dispUrl);

  const geo = new THREE.PlaneGeometry(width, height, 48, 48);
  const mat = new THREE.MeshStandardMaterial({
    map,
    normalMap,
    displacementMap,
    displacementScale: depthScale,
    alphaTest: 0.45,
    roughness: 0.36,
    metalness: 0.55,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
```

---

## 4. 2D-to-3D Hero Asset Checklist (Zero Low-Poly Fallback)

- [ ] **No Raw Primitive Hero Props:** Every hero asset (jar, dragons, coins, pickaxe, golden egg, oil bottle, ship) has high-res illustrated `map` + `normalMap`/`bumpMap` + `displacementMap` (or crisp alpha cutout relief) — never plain grey/yellow `BoxGeometry`/`SphereGeometry`/`CylinderGeometry`.
- [ ] **Zero Floating Un-grounded Objects:** Any floating orb/ball/prop must either rest physically inside a mount/jaw/chain OR show clear intentional magical energy aura + glow contact shadow.
- [ ] **Interior Depth & Reflections:** Interior rooms (`Vault`, cabins, shops) must NEVER use flat `unlit: true` alone with un-textured primitives. Add baked AO shading, `PMREM` reflections on metallic/glass props, and cast shadows.
- [ ] **Texture Resolution Gate:** Hero prop textures are `>= 512px–1024px` with `anisotropy = 8` and `SRGBColorSpace`.
