# 01 — Character Fidelity, Variable-Width Outline, Shadow Loss & Strict HTML Viewer Rule

**Covers Timestamps:** `0:00`, `0:01`, `0:04`, `0:05`, `0:07`, `0:08`, `0:13`, `0:16–0:18`, `0:42`  
**Related Files:** [00_MASTER_INDEX_AND_MANIFEST.md](./00_MASTER_INDEX_AND_MANIFEST.md) · [02_ANIMATION_WALK_EXPRESSIONS_AND_MODULAR_108_FACES.md](./02_ANIMATION_WALK_EXPRESSIONS_AND_MODULAR_108_FACES.md) · [puppet_lit_variable_outline_v2.js](./07_CORRECTED_REFERENCE_MODULES/puppet_lit_variable_outline_v2.js)

---

## 1. Exact Forensic Answers

### A. Why did our characters look SO TINY compared to Ricks Clips?
Let's calculate the exact vertical screen fill of our characters inside a `1080×1920` portrait frame using our actual code values:

- In [ricks_puppet_cast_engine.js](file:///C:/Users/Acer/Desktop/ricks-clips-system/crazy_60s_short/ricks_puppet_cast_engine.js#L76-L119):
  - `strawHat.heightM = 1.88m`
  - `fatMayor.heightM = 1.98m`
  - `fatChef.heightM = 1.92m`
  - `rookie.heightM = 1.72m`
- In [director_60s_timeline.js](file:///C:/Users/Acer/Desktop/ricks-clips-system/crazy_60s_short/director_60s_timeline.js#L98-L189):
  - `B01` camera distance to `strawHat` (`z = 8.6`) from `z = 14.5` is **`5.9m`**, with `fov = 44°` → visible vertical frustum height at `5.9m` is `2 × 5.9 × tan(22°) = 4.77m` (`strawHat` fills `~39%`, okay near end — wait, at `f=0`, `strawHat` is at `x=-2.3` off-center!).
  - `B04` Vault camera distance (`z = 6.3` to `z = -1.4`) is **`7.7m`** with `fov = 48°` → frustum height `= 2 × 7.7 × tan(24°) = 6.86m`. **`strawHat` (`1.88m`) fills only `27.4%` of frame height!**
  - `B06` Courtyard camera distance (`z = 12.2` to `ace` at `z = 0.7`) is **`11.5m`** with `fov = 48°` → frustum height `= 10.2m`. **`ace` (`1.90m`) fills only `18.6%` of frame height!**
  - `B07` Crane aerial distance (`pos = [3.2, 13.5, 34.0]` to `z = 4.5`) is **`~32m`** → characters drop to **`~6%` tiny dots!**
  - `B08` Meadow shot distance (`z = 16.6` to `z = 8.4`) is **`8.2m`** with `fov = 48°` → frustum height `= 7.3m` → puppets fill only **`25%`**!
  - **Ricks Clips reference benchmark** (`The Ancient Jar` & `Storm Oil` contact grids):
    - **Close-up (CU):** Character fills **`55%–72%`** of frame height (`~3.0–3.8m` lens distance at `fov 40°`).
    - **Medium Shot (MS):** Character fills **`40%–52%`** of frame height (`~4.5–5.8m` lens distance at `fov 40°`).
    - **Wide / Establishing:** Character fills **`22%–32%`** — NEVER `6%–18%` for talking/acting characters.

### B. Why did the outline look UNEVEN in the HTML viewer, but FLAT & EVEN everywhere in the video?
This is the exact single line difference that destroyed the hand-drawn depth:

- **WRONG CODE (Actual line in `ricks_puppet_cast_engine.js` lines 710–711 and line 795):**
  ```javascript
  // Torso outline — uniform width all 360 degrees!
  drawNormalizedBezier(ctx, torsoSegs, 0, 0, torsoW, torsoH, 0);
  ctx.strokeStyle = INK; ctx.lineWidth = 4.6; ctx.stroke();

  // Head outline — uniform width all 360 degrees!
  drawNormalizedBezier(ctx, HEAD_BASE, cx, headCY, headR * 1.05, headR, headTurn * 0.035);
  ctx.strokeStyle = INK; ctx.lineWidth = 4.8; ctx.stroke();
  ```
- **Why uniform `ctx.lineWidth = 4.8` looks flat:**
  In real cartoon/Ricks Clips ink work (and in `cartoon-3d-short` & the HTML Puppet Studio reference), the dark plum outline (`#201628`–`#241726`) is **variable-width (thicker on the bottom and shadow side, thinner on the lit upper-left rim)** by `~1.4×–2.1×` (e.g. `3.0px` lit crown → `6.8px` shadow cheek/chin). Drawing one flat constant `ctx.lineWidth` makes every puppet read like a vector sticker pasted in MS Paint.

### C. Why did the characters have NO directional scene shadow or lighting reaction?
- **WRONG CODE (Actual lines in `ricks_puppet_cast_engine.js` lines 536–541):**
  ```javascript
  const geo = new THREE.PlaneGeometry(widthM, heightM);
  const mat = new THREE.MeshBasicMaterial({
    map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide
  });
  ```
- **Root Cause:** `THREE.MeshBasicMaterial` **completely ignores** `DirectionalLight`, `HemisphereLight`, `PointLight` (street lamps / deck lanterns), ambient sunset tint, night blue tint, and `receiveShadow`. At `0:07` (Vault), `0:13` (evening courtyard), and `0:42` (dark night storm deck), puppets stayed glowing at pure `#FFFFFF` brightness instead of taking warm sunset highlights or cool cobalt night shading!
- Even worse: `contactShadow` was only a faint radial blob (`rgba(20,14,24,0.55)`) directly underneath the feet with zero **sun-direction ground shadow tail** matching the building/tree shadow vector.

### D. Why did the first localhost preview ALSO come out flat before being fixed the second time?
Same exact habit: when extracting a complex interactive HTML file (`puppet_studio_30fps_108faces.html`), agents often try to **summarize and rewrite** a "clean minimal version" from memory instead of **copying the exact drawing functions, contour arrays, shadow gradients, and outline logic verbatim**. Rewriting from summary drops:
- Variable-width shadow-side stroke weighting
- Inner rim mask clipping
- Sub-pixel curve control points
- Grounded contact shadow + directional light-receiving material

### E. Why were two characters standing on a roof/balcony (`0:13`) and two hidden in bushes (`0:13`)?
Look at `crazy_60s_short.html`:
- `extBalcony` was a bare thin slab floating at `(7.6, 2.05, 0.4)` (`y = 2.05m`, barely attached to `aptTowerR`) with no railing, doorway, or depth lip — making `ace` and `rookie` look pasted onto a floating roof ledge.
- `bushSpotList` had a `0.85–1.05m` tall Simon 3D bush at `(4.9, 3.8)` right in front of the `B06` plaza path where `strawHat` and `fatMayor` ran (`z = 3.8 → 8.6`), visually burying them waist-deep like campers in bushes!

---

## 2. STRICT HTML VIEWER EXTRACTION RULE (MANDATORY RESTRICTION)

```text
ALLOWLIST (MAY EXTRACT FROM puppet_studio_30fps_108faces.html):
  [YES] Exact HEAD_BASE and TORSO_CONTOURS bezier coordinates
  [YES] Exact variable-width dark-plum ink outline rendering (thick shadow/bottom, thin lit edge)
  [YES] Exact cylindrical cloth wrapping / horizontal slide math (clamped inside contour clip)
  [YES] Exact facial feature sliding & 108-matrix part coordinates
  [YES] Exact radial + cylindrical head/torso shading & inner rim highlight

DENYLIST (STRICTLY FORBIDDEN TO LIFT FROM HTML VIEWER):
  [NO]  Do NOT lift demo chairs, tables, benches, fences, posts, or room props from the HTML viewer
  [NO]  Do NOT bake fence/post props onto the character's 2D canvas (showFenceProp / showPostProp)
  [NO]  Do NOT lift pre-baked demo UI animations verbatim as video storytelling
        -> Use the dedicated animation creation skill: `ricks_clip_character_animation_package`
```

---

## 3. Wrong Code vs. Corrected Code

### Wrong (Uniform Flat Outline + Unlit BasicMaterial)
```javascript
// WRONG: flat uniform stroke + unlit material ignores sunset/night/lamps!
const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25 });
ctx.strokeStyle = '#241822';
ctx.lineWidth = 4.8; // Identical on lit side AND shadow side -> flat sticker look!
ctx.stroke();
```

### Corrected (Variable-Width Shadow-Side Ink + Scene-Lit Material)
Use the drop-in module [puppet_lit_variable_outline_v2.js](./07_CORRECTED_REFERENCE_MODULES/puppet_lit_variable_outline_v2.js):
- Draws **base stroke (`3.2px`)** around the contour, then **offset inner-shadow thickened pass (`+3.4px` on the bottom & shadow side away from `uSunDir2D`)** in deep plum `#201628`.
- Replaces `MeshBasicMaterial` with a **custom soft toon/Lambert lit material (`MeshLambertMaterial` or custom `ShaderMaterial`)** receiving scene key light, hemisphere fill, night/sunset tint, and point-light lamp reflections while keeping dark plum ink legible (`minAmbient: 0.45`).

---

## 4. Character & HTML Viewer Checklist (Must Pass Every Shot)

- [ ] **Exact Screen-Fill Ratio:** CU `55–72%`, MS `40–52%`, Wide `22–32%` of `1920px` height. Never `6–18%` for acting characters.
- [ ] **Variable-Width Plum Outline:** Shadow/bottom contour stroke is `1.6×–2.1×` thicker than the sunlit top/side edge. Zero uniform `lineWidth` outlines.
- [ ] **Real Scene Lighting:** Puppets use a light-reactive material (`MeshLambertMaterial`/toon shader), NEVER raw `MeshBasicMaterial`. At sunset they warm up; at night they cool down; next to lamps they catch warm point-light rim glow.
- [ ] **Directional Shadow + Contact Blob:** Every grounded puppet has BOTH a tight soft contact AO disc AND a real `castShadow` silhouette aligned with the sun direction.
- [ ] **Zero Baked Props in Puppet Canvas:** `showFenceProp` / `showPostProp` / chairs / tables are forbidden inside `Canvas2D` puppet rendering. All interactive furniture/fences are real 3D world props.
- [ ] **HTML Extraction Verified:** Only character geometry/outline/slide/shading logic was taken from the HTML viewer — ZERO demo furniture or demo loops.
- [ ] **Bush & Roof Sightline Clearance:** No bush or railing overlaps character torsos or buries standing characters (`camera ray` + `2.0m clearance sphere` check).
