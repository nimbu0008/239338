# 05 — VFX, Lighting, Water, Storm Oil, Rain, Cloth & Ghibli Smoke Audit

**Covers Timestamps:** `0:00`, `0:04`, `0:05`, `0:13`, `0:16–0:18`, `0:26`, `0:42`, `0:43`, `0:46`, `0:47`  
**Drop-In Code:** [storm_vfx_and_cloth_v2.js](./07_CORRECTED_REFERENCE_MODULES/storm_vfx_and_cloth_v2.js)

---

## 1. Exact Forensic Answers (Why Some Systems Worked & Others Were Ignored)

### Why did the sky/water shaders work on the open sea, while storm waves, rain, smoke, lamps, and flags looked fake?
Because the main ocean plane called `createGhibliAnimeWater(...)` from `test_25d_threejs/lib/`, while **every secondary FX element** inside `crazy_60s_short.html` and `world_25d_assets.js` was hand-coded inline with quick **`MeshBasicMaterial` primitives** that ignored lighting, wind, and refraction:

| Timestamp | Defect | Exact File & Line | Root Cause | Required Fix |
| :--- | :--- | :--- | :--- | :--- |
| `0:13`, `0:16–0:18`, `0:43` | Dead street lamps / no light pools or reflections on cobbles | `crazy_60s_short.html` lines `325–334` | `streetLamps` created `SphereGeometry` bulbs with `MeshBasicMaterial({ color: '#fef08a' })` and **ZERO `THREE.PointLight`s** or ground specular glow pools! | Add warm `PointLight` + soft additive radial light-pool decal on cobbles beneath every active lamp at sunset/night. |
| `0:26` | Dragon Jar reflection looked like a flat yellow polygon cone | `crazy_60s_short.html` lines `400–404` | `energyGeyser = new THREE.Mesh(new THREE.ConeGeometry(0.85, 16.0, 16, 1, true), MeshBasicMaterial)` — raw solid opaque-ish cone! | Replace with soft layered additive Fresnel volumetric shader beam with animated noise ribbons, particle sparks, and synchronized scene exposure flash. |
| `0:42` | Oil stream looked like a stiff yellow garden hose | `world_25d_assets.js` line `558` | `TubeGeometry` using flat `MeshBasicMaterial({ color: '#fbbf24', opacity: 0.85 })` — zero specular highlights, zero flowing UV ripples, zero taper or gravity breakup. | Use `createGlossyOilStream()` shader in `storm_vfx_and_cloth_v2.js`: tapered width, flowing animated specular bands, amber-to-gold rim sheen, and ripple splash rings where it hits water. |
| `0:42`, `0:46` | Rigid rectangular flags/sails with zero cloth/wind motion | `world_25d_assets.js` lines `520–530` | Static `PlaneGeometry` sails with a fixed cosine bulge computed **once at load time** — zero per-frame vertex wind animation! | Use `createWindClothShader()` in `storm_vfx_and_cloth_v2.js`: per-frame travelling sine + gust harmonics displacing vertices along `uWindDir` synchronized with storm intensity. |
| `0:43` | Rain looked like thick flat rectangular cubes dropping from sky | `crazy_60s_short.html` lines `419–423` | `const rainGeo = new THREE.BoxGeometry(0.025, 0.65, 0.025);` with flat `MeshBasicMaterial` — thick floating 3D rods! | Use `createStormRainStreaks()` in `storm_vfx_and_cloth_v2.js`: ultra-thin camera-facing slanted additive streaks (`0.006m × 1.1m`) with soft alpha fade at both ends + ground/deck splash rings. |
| `0:46` | Storm surge tsunami looked like a transparent flat slab | `world_25d_assets.js` lines `595–610` | `ExtrudeGeometry` with static low-opacity `waveMat` instead of our animated Ghibli ocean shader (`F2-F1` caustics, crisp crest foam, dark cobalt storm gradient). | Pipe animated flowing water-caustic UV shader + layered painterly white/cyan crest curl ribbons directly onto the curling wave surface. |
| `0:47` | Smoke/crash foam looked like bright daytime white stickers | `world_25d_assets.js` line `635` & `crazy_60s_short.html` line `368` | `foamRibbonMat = new THREE.MeshBasicMaterial(...)` — **ignores night lighting**, so it rendered pure `#FFFFFF` even in a dark midnight storm! | Use **scene-lit cel-shaded dark Ghibli smoke/foam** (`createGhibliLitSmoke()`): shadows tint deep slate-blue `#24344d` at night, warm amber-grey at sunset, soft bright white only in sunlit midday, with billowy curling dissipation. |
| `0:04`, `0:16–0:18` | Empty isolated city / island feel & flat blue water | `crazy_60s_short.html` | Few background layers beyond the single `r=20.1` cylinder quay; distant horizon had no silhouettes, terraced village walls, market stalls, crates, or harbor clutter. | Layer **midground & distant parallax silhouettes** (distant islands, lighthouses, harbor cranes, stacked crates, barrels, lanterns, flowerbeds, benches, market awnings) to match Ricks Clips' rich visual density. |

---

## 2. Atmosphere Reactivity Rule (Mandatory)

When a story beat triggers a storm, explosion, sunset, or magic event, **ALL five layers must react together** (never only the sky dome):
1. **Sky & Clouds** (`skyObj.setMood(...)`)
2. **Sun / Moon Key & Fill Ratios** (`lightRig.applyPreset(...)` — never blow out shadows)
3. **Wind Velocity Uniform** (`uWindStrength` shared across grass, trees, flags, sails, rain angle, AND smoke drift!)
4. **Water & Oil Speculars** (`waterObj.setPreset(...)` + `uWaveAmp` + `uSunDir`)
5. **Material Luminance of VFX & Characters** (ZERO `MeshBasicMaterial` on smoke, rain, oil, sails, or puppets — everything reacts to night/sunset tint!).

---

## 3. VFX, Simulation & Environment Checklist

- [ ] **No `MeshBasicMaterial` on Smoke/Foam/Oil/Sails/Puppets:** Every world-space VFX element responds to scene ambient/sun/moon color.
- [ ] **Lit Lamps Cast Real Glow:** Every visible lamp bulb has a `PointLight` + ground reflection pool decal when dusk/night begins.
- [ ] **Thin Tapered Rain Streaks (Zero Cubes):** Storm rain uses soft-ended translucent camera-facing streak planes, never `BoxGeometry` rods.
- [ ] **Live Cloth & Sail Wind Simulation:** Flags, banners, sails, and awnings animate per frame using shared `uWindStrength` and `uWindDir`.
- [ ] **Animated Wave Shader on Tsunamis:** Any giant wave or storm surge uses flowing water caustics, depth color gradient, and curling crest foam — never a flat transparent `ExtrudeGeometry`.
- [ ] **Dark Storm-Matched Ghibli Smoke:** Nighttime smoke/foam drops luminance cleanly (`#334155 → #64748b` with pale rim highlight only facing lightning/lanterns), never glowing `#FFFFFF`.
- [ ] **Layered Environment Density:** Distant horizon contains layered town/island/mountain silhouettes + foreground harbor props (crates, ropes, barrels, stalls) so the world never feels like an empty floating circle.
