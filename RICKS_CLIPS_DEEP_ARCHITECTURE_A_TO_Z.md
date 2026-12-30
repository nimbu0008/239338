# RICKS CLIPS — COMPLETE A-TO-Z DEEP TECHNICAL ARCHITECTURE MANUAL

> **Scope:** Source-verified A-to-Z engineering manual covering every folder, subsystem, shader, rig, camera engine, QA gate, and render/audio pipeline across:
> - `C:\Users\Acer\Desktop\ricks-clips-system\` (Active Runtime & Hard-Lock Engine)
> - `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\` (Master Asset, Texture, Checklist & Skill Archive)
> - `c:\Users\Acer\Desktop\yt prograssive\` (Workspace Lab, Remotion/Three.js Prototype & Renders)
>
> **Verification Rule:** Every file path, exported function/class signature, constant, shader uniform, and status tag below was verified directly from source code on disk.

---

## TABLE OF CONTENTS

1. [Subsystem 1: Puppet / Character Rig, Shading & Roster System](#subsystem-1-puppet--character-rig-shading--roster-system)
2. [Subsystem 2: Animation Generator, Action Lexicon & 2-Bone IK System](#subsystem-2-animation-generator-action-lexicon--2-bone-ik-system)
3. [Subsystem 3: Modular Facial Expressions (108 Matrix) & Balloon Bounce System](#subsystem-3-modular-facial-expressions-108-matrix--balloon-bounce-system)
4. [Subsystem 4: 2D-to-3D Conversion Skills (OLD Projection + NEW Relief/Cutout + Building Library)](#subsystem-4-2d-to-3d-conversion-skills-old-projection--new-reliefcutout--building-library)
5. [Subsystem 5: Environment & Foliage Factories (Terrain, Grass, Trees, Sky, Water)](#subsystem-5-environment--foliage-factories-terrain-grass-trees-sky-water)
6. [Subsystem 6: Lighting, Shadows, HDRI PMREM & Time-of-Day Mood System](#subsystem-6-lighting-shadows-hdri-pmrem--time-of-day-mood-system)
7. [Subsystem 7: Camera Consciousness, Curves, C++ Engine & Multi-Cam System](#subsystem-7-camera-consciousness-curves-c-engine--multi-cam-system)
8. [Subsystem 8: VFX & Global Wind Simulation (Rain, Cloth, Oil, Smoke)](#subsystem-8-vfx--global-wind-simulation-rain-cloth-oil-smoke)
9. [Subsystem 9: Pre-Render QA Validators, Forensics & Hard-Lock Gates](#subsystem-9-pre-render-qa-validators-forensics--hard-lock-gates)
10. [Subsystem 10: Render, Deterministic Seek, SRT/Timings & FFmpeg Audio Mux Pipeline](#subsystem-10-render-deterministic-seek-srttimings--ffmpeg-audio-mux-pipeline)
11. [Subsystem 11: Remaining Folders, Multi-Agent Specs, Reference Datasets & Archive Packs](#subsystem-11-remaining-folders-multi-agent-specs-reference-datasets--archive-packs)
12. [Final End-to-End Production Pipeline Flowchart](#final-end-to-end-production-pipeline-flowchart)

---

## SUBSYSTEM 1: Puppet / Character Rig, Shading & Roster System

### 1.1 `exact_folder_and_entry_files`
- **Active Classic 7 Cast:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\puppet_studio_verbatim_v2.js`
- **Active 40-Character V4 Cast (20 Men + 20 Women):** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\puppet_v4_actor.js` + `C:\Users\Acer\Desktop\ricks-clips-system\puppet_studio_v4\index.html` + `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\puppet_studio_v4_library\puppet_studio_v4.html`
- **Shared Lit Material & Variable-Width Outline Core:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\core_modules\puppet_lit_variable_outline_v2.js`
- **Deprecated / Legacy Rigs (DO NOT USE):**
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\RicksProceduralCharacter.js`
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\RicksSeamlessCharacterRig.js`
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\Lucid25DIllusionRig_v1.js`
  - `C:\Users\Acer\Desktop\ricks-clips-system\ancient_king_25d_complete_package\ancient_king_rig_manifest.json` (early single-character PNG layer prototype)

### 1.2 `what_problem_it_solves`
Prevents agents from "summarizing" characters into flat, glowing, uniform-outline stick figures (`MeshBasicMaterial` + `ctx.lineWidth = 4.8`) or crab-walking sideways billboards. Guarantees 1:1 visual parity with the HTML Puppet Studio (variable-width dark-plum `#241726` ink, cylindrical cloth/head turn wrapping, 2-bone IK limbs, inner rim highlights, directional shadow crescents, and grounded Three.js cast shadows).

### 1.3 `how_it_works_step_by_step_a_to_z`
1. **Canvas2D Procedural Rig Synthesis:** Each character is drawn onto an offscreen HTML5 Canvas2D (`CanvasTexture`) using exact normalized cubic Bézier contours (`HEAD_BASE`, `makeHeadProfile`, `TORSO_CONTOURS` or `TORSO_PILL`).
2. **2-Bone Analytical IK Limbs:** `solve2BoneIK2D(sx, sy, tx, ty, L1, L2, bendSign)` computes shoulder/elbow/hand and hip/knee/foot coordinates; `drawSoftPipeLimb()` renders smooth quadratic Bézier pipe limbs with `PIPE_ARM_FLEX = 0.52` and `PIPE_LEG_FLEX = 0.45` (keeping arms tucked naturally instead of flaring out).
3. **Cylindrical 2.5D Turn & V4 Garment Wrapping:** Horizontal `headTurn` / `bodyTurn` slides facial features, hair (`drawV4HairBack` + front bangs), crowns, and PNG torso wraps (`../puppet_studio_v4/textures/men/M01..M20.png` and `women/F01..F20.png`) inside the torso clipping mask.
4. **3-Pass Variable-Width Plum Outline (`strokeVariableWidthOutline`):** Draws base contour at `litWidth = 3.0px`, then offsets along `(shadowOffsetX = 2.4, shadowOffsetY = 3.2)` at `shadowWidth = 7.5px` in `#241726`, creating a 2.5× thicker shadow-side ink weight.
5. **Lit Three.js Plane Mounting (`createLitPuppetMaterial`):** Uploads the `CanvasTexture` (`SRGBColorSpace`) into a `THREE.MeshStandardMaterial` (`alphaTest: 0.5`, `roughness: 0.82`, `emissiveIntensity: 0`, `transparent: false`) paired with a `MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5 })` so the puppet casts real silhouette shadows onto the ground and reacts to sun/sunset/night lights.
6. **Non-Crab-Walk Stride (`computeHeadingStride`):** Computes `signedTurn` between camera-to-puppet vector and walk velocity so the character turns toward movement/props rather than sliding sideways.

### 1.4 `exact_code_and_api_signatures`
From `ricks_hard_lock/core_modules/puppet_lit_variable_outline_v2.js`:
```js
export const PLUM_INK_HEX = '#241726';
export function strokeVariableWidthOutline(ctx, drawPathFn, {
  inkColor = PLUM_INK_HEX, litWidth = 3.0, shadowWidth = 7.5,
  shadowOffsetX = 2.4, shadowOffsetY = 3.2
} = {});
export function createLitPuppetMaterial(THREE, tex, {
  alphaTest = 0.5, roughness = 0.82, metalness = 0.0
} = {});
export function computeHeadingStride(velX, velZ, camToActorX, camToActorZ, speed);
```
From `ricks_hard_lock/puppet_studio_verbatim_v2.js`:
- `PUPPETS`: `{ strawHat, emperador, purpleLady, orangeStache, hatFarmer, ace, rookie }`
- `HEAD_PROFILES`, `TORSO_CONTOURS`, `drawNormalizedBezier(ctx, segs, ox, oy, sx, sy, asymX)`
From `ricks_hard_lock/puppet_v4_actor.js`:
- `V4_CAST`: `{ M10, M01, M03, F01, F07, ... }` referencing `../puppet_studio_v4/textures/men/*.png` and `women/*.png`, `solve2BoneIK2D`, `drawSoftPipeLimb`, `drawV4HairBack`.

### 1.5 `why_it_looks_advanced_not_low_quality`
- Variable-width `#241726` plum ink (`3.0px` lit vs `7.5px` shadow) + inner rim highlight + directional shadow crescent give hand-drawn 2.5D volume instead of flat MS-Paint stickers.
- `MeshStandardMaterial` + `MeshDepthMaterial` (`alphaTest: 0.5`) allows real scene lights, HDRI reflections, and ground shadow projection.
- Long-robe characters (`emperador`) tuck legs/shoes cleanly (`tucked_shoes` rule), whereas pill/pants characters (`strawHat`, `orangeStache`, `V4_CAST`) use full 2-bone IK legs grounded at `y = 0`.

### 1.6 `how_to_wire_it_into_a_new_scene`
1. Import `puppet_studio_verbatim_v2.js` (for classic 7) or `puppet_v4_actor.js` (for `M01–M20` / `F01–F20`).
2. Ensure `tex` paths resolve relative to `ricks_hard_lock/` (`../puppet_studio_v4/textures/...`).
3. Update the puppet's Canvas2D each frame inside `window.__seek(frame)` using `time = frame / 30`, setting `tex.needsUpdate = true`, and mount the plane bottom-center at `y = terrain.getGroundY(x, z)`.

### 1.7 `dependencies_and_connections`
- Depends on `core_modules/puppet_lit_variable_outline_v2.js`, `test_25d_threejs/lib/modular_face_expression_engine.js`, and `crazy_60s_short/ricks_puppet_cast_engine.js` (`FACE_PARTS`, `NAMED_EXPRS`).
- Screen-height framing locked by `visual_measurements_lock.json` (`closeup: [0.58, 0.72]`, `medium: [0.48, 0.62]`, `full_walk: [0.30, 0.42]`, `establishing: [0.18, 0.26]`).

### 1.8 `mandatory_guardrails_and_failure_modes`
- **Floating limbs:** Must anchor `root` at `y = getGroundY(x, z)` and clamp IK foot `y` to ground plane.
- **Washed-out colors:** Always set `tex.colorSpace = THREE.SRGBColorSpace` and `emissiveIntensity: 0`.
- **Same-frame bystander sync:** Stagger `blinkOffsetSec` and `breathPhase` per character so crowd characters never blink or bounce in unison.

### 1.9 `what_must_never_be_rewritten_inline`
- NEVER rewrite `HEAD_BASE`, `TORSO_CONTOURS`, `strokeVariableWidthOutline`, `createLitPuppetMaterial`, or `V4_CAST` hair/wrap logic inline inside a scene HTML file.

### 1.10 `current_status_and_conflicts`
- `puppet_studio_verbatim_v2.js` + `puppet_v4_actor.js` + `puppet_lit_variable_outline_v2.js`: **`PRODUCTION_READY`**.
- `RicksProceduralCharacter.js` (`MeshBasicMaterial` unlit), `RicksSeamlessCharacterRig.js` (uniform `6.5px` stroke, cyan placeholder), `Lucid25DIllusionRig_v1.js` (superseded PNG part rig): **`DEPRECATED_DUPLICATE`** — never import in new scenes.

---

## SUBSYSTEM 2: Animation Generator, Action Lexicon & 2-Bone IK System

### 2.1 `exact_folder_and_entry_files`
- **Primary JS Engine:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\puppet_animation_engine.js`
- **Package Mirror + Python/C++ Ports + Spec:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_clip_character_animation_package\` (`puppet_animation_engine.js`, `puppet_animation_engine.py`, `puppet_ik_solver.hpp`, `animations_master_spec.json`, `bad_code_checklist.md`)
- **Archive Pack:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\Ricks_clip_character_animation_package.zip`

### 2.2 `what_problem_it_solves`
Replaces stiff, standing-still puppets and broken waving loops with physics-driven procedural actions (`walk`, `fence_vault`, `post_kick`, `sit`, `drive`, `pour`, `talk`, `idle`, etc.) that respect 2-bone IK constraints, anticipation/follow-through, and grounded foot contacts.

### 2.3 `how_it_works_step_by_step_a_to_z`
1. **Normalized Progress `u ∈ [0, 1]`:** Driven deterministically by `(frame - startFrame) / durationFrames` (never `Date.now()` or `requestAnimationFrame` delta).
2. **Action Evaluator (`evaluatePuppetAction`):** Takes `(actionName, u, unit, torsoH, torsoW)` and outputs bone/IK targets: `hipOffsetY`, `torsoLean`, `headTilt`, `handL`, `handR`, `footL`, `footR`, `squashX`, `squashY`.
3. **Easing & Overshoot:** Uses `easeOutBack(t)` and multi-phase timing (anticipation -> strike/vault -> overshoot -> settle) derived from 21 animation tutorial principles cataloged in `animations_master_spec.json` (`PIPE_ARM_FLEX: 0.52`, `PIPE_LEG_FLEX: 0.45`, `blink_cycle_frames: 105`, `eyes_lead_head_frames: 4`).
4. **Cross-Language Parity:** Identical math exists in `.js` (runtime), `.py` (offline verification/scripts), and `.hpp` (C++ engine).

### 2.4 `exact_code_and_api_signatures`
From `test_25d_threejs/lib/puppet_animation_engine.js`:
```js
export function easeOutBack(t);
export function evaluatePuppetAction(actionName, u, unit, torsoH, torsoW);
```
From `animations_master_spec.json`:
```json
"core_rig_constants": {
  "INK": "#241822", "PIPE_ARM_FLEX": 0.52, "PIPE_LEG_FLEX": 0.45,
  "blink_cycle_frames": 105, "blink_duration_frames": 5,
  "eyes_lead_head_frames": 4, "face_slide_clamp": 0.24, "max_head_turn_rad": 1.2
}
```

### 2.5 `why_it_looks_advanced_not_low_quality`
Enforces weight shift, squash-and-stretch, elbow/knee pole constraints (`bendSign = -side * 0.55` for arms), and anticipation frames so characters look weighty and expressive rather than floating or robotic.

### 2.6 `how_to_wire_it_into_a_new_scene`
Call `evaluatePuppetAction(beat.action, u, unit, torsoH, torsoW)` inside the puppet's per-frame draw pass and feed the returned `handL/R` and `footL/R` targets into `solve2BoneIK2D(...)`.

### 2.7 `dependencies_and_connections`
Feeds directly into `puppet_studio_verbatim_v2.js` and `puppet_v4_actor.js`. Synchronized with beat timestamps from `director_60s_timeline.js` or `timings.ts`.

### 2.8 `mandatory_guardrails_and_failure_modes`
- `ricks_gate.py` & `failure_checklist.json` ban reading `ikArmL.start` before initialization (`NO_UNDEFINED_IK_REF_IN_LOOP`).
- Must NOT use `PIPE_ARM_FLEX = 1.0` or `flexScale = 0.65` (causes wide outward flexing arms).

### 2.9 `what_must_never_be_rewritten_inline`
Never hand-code ad-hoc `Math.sin(t)` arm flapping in scene HTML; use `evaluatePuppetAction` and `solve2BoneIK2D`.

### 2.10 `current_status_and_conflicts`
- `test_25d_threejs/lib/puppet_animation_engine.js` + `ricks_clip_character_animation_package/`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 3: Modular Facial Expressions (108 Matrix) & Balloon Bounce System

### 3.1 `exact_folder_and_entry_files`
- **Engine:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\modular_face_expression_engine.js`
- **108 Matrix JSON:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\facial_expressions_108_matrix.json`
- **Face Parts & Named Expressions:** `C:\Users\Acer\Desktop\ricks-clips-system\crazy_60s_short\ricks_puppet_cast_engine.js` (`FACE_PARTS`, `NAMED_EXPRS`)
- **Archive & Guides:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\MODULAR_FACIAL_EXPRESSIONS_108_SKILL_PACK.zip`, `MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md`

### 3.2 `what_problem_it_solves`
Fixes stiff, lifeless expression swaps where mouths/brows hard-pop in 1 frame, or where heads turn without eyes leading first. Delivers the "balloon bounce" squash-and-stretch reaction seen in reference Shorts when expressions change.

### 3.3 `how_it_works_step_by_step_a_to_z`
1. **108-Face Combinatorial Matrix:** Mixes `6` eye styles × `6` brow styles × `3` mouth states (plus named presets like `smug`, `shocked`, `evilGrin`, `laugh`).
2. **Damped-Spring / Bounce Curve (`easeOutBounceBack`):** On expression change (`fromExpr -> toExpr`), drives a calibrated spring bounce (`1.18` overshoot, or `zeta = 0.46, omegaN = 21.0` over `18` frames in `puppet_v4_actor.js`) that physically squashes/stretches the head/face features on impact—only on expression change, NOT continuously.
3. **4-Frame Eyes-First Gaze Lead (`evaluateEyesFirstHeadFollow`):** When looking at a new target, eyes shift `4` frames (`~0.133s` at 30fps) *before* the head rotates, followed by `2–3` frames of hat/hair/crown secondary lag.
4. **Periodic Blink (`evaluatePeriodicBlink`):** Triggers a `4`-frame (`0.133s`) blink every `3.0–4.0` seconds with per-character phase offset.
5. **1.32× Mobile Exaggeration:** Scales facial features by `1.32x` in `#241726` plum ink for vertical 9:16 mobile readability.

### 3.4 `exact_code_and_api_signatures`
From `test_25d_threejs/lib/modular_face_expression_engine.js`:
```js
export function easeOutBounceBack(t);
export function evaluatePeriodicBlink(timeSec, periodSec = 3.5, blinkDurSec = 0.133, offsetSec = 0);
export function evaluateEyesFirstHeadFollow(u, leadFrames = 4, totalFrames = 18);
export function renderModularFace(ctx, state, cx, cy, hr, inkCol = '#241726');
```

### 3.5 `why_it_looks_advanced_not_low_quality`
Mouths morph smoothly (`mouthA -> mouthB` via `easeOutBounceBack`) with physical head squash/stretch and staggered eyes-first gaze, matching frame-by-frame hand-animated Shorts.

### 3.6 `how_to_wire_it_into_a_new_scene`
Pass `{ fromExpr, toExpr, exprU, blink, lookX, lookY }` into `renderModularFace` (already wired inside `puppet_studio_verbatim_v2.js` and `puppet_v4_actor.js`).

### 3.7 `dependencies_and_connections`
Locked by `manifest_lock.json` (`modular_face_expression_engine.js`, `facial_expressions_108_matrix.json`). Enforced by `enforce_gate.py` (`BAN_MOUTH_HARD_POP`).

### 3.8 `mandatory_guardrails_and_failure_modes`
- `BAN_MOUTH_HARD_POP`: Never assign `mouthB = FACE_PARTS.mouths[...]` without lerping from `mouthA` with `easeOutBounceBack`.
- Never run balloon bounce continuously on every frame; trigger ONLY on expression transition windows (`exprU ∈ [0, 1]`).

### 3.9 `what_must_never_be_rewritten_inline`
Never replace `renderModularFace` with two dot eyes and a straight line.

### 3.10 `current_status_and_conflicts`
- `modular_face_expression_engine.js` + `facial_expressions_108_matrix.json`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 4: 2D-to-3D Conversion Skills (OLD Projection + NEW Relief/Cutout + Building Library)

### 4.1 `exact_folder_and_entry_files`
- **OLD Projection Mapping (Camera-Projected 2D Layers):**
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\projection_2d_to_3d_factory.js`
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\projection_2d_to_3d_config.json`
- **NEW Advanced 2.5D Illusion & Relief Builder:**
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\Illusion25DSceneBuilder.js`
- **City Builder:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\city_25d_builder.js`
- **Curated Building & Hero Prop Library:** `C:\Users\Acer\Desktop\ricks-clips-system\Building and House Library\` (mirrored in `RICKS CLIP MATTERIAL\Building and House Library\`):
  - `architectural_trio_3d.js` + `architectural_trio_studio.html` (3 supporting/neighbor buildings: Parisian Townhouses, Craftsman Suburban House, Cobalt-Blue Home)
  - `the_daily_bean_cafe_3d.js` (True `THREE.Shape + .holes + ExtrudeGeometry` 0.32m-thick walls with recessed 3D interior room, curtains, shelves, counter, glass)
  - `pratt_steel_truss_bridge_3d.js` (Riveted sage-green Pratt steel truss bridge + gusset plates + stone abutments)
- **Archive Pack:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\2D_TO_3D_BUILDINGS_INTERIORS_*`

### 4.2 `what_problem_it_solves`
Solves two classic failure modes: (a) flat pasted-sticker buildings with zero window depth (`flat frame on a box`), and (b) low-poly primitive props (`green bars + 3 red rectangles`) instead of rich painted 2.5D relief or true cutout 3D interiors.

### 4.3 `how_it_works_step_by_step_a_to_z`
1. **Method A — Camera Projection Mapping (`projection_2d_to_3d_factory.js` + `Illusion25DSceneBuilder.js`):**
   - Places background/midground/foreground cards along the camera frustum ray (`placeLayerAlongCameraRay`), then calls `projectUVsFromCamera` / `applyCameraProjectionUVs` so a single 2D illustration maps seamlessly onto 3D proxy geometry with parallax.
2. **Method B — Depth Relief Facade (`createReliefFacadeMesh`):**
   - Uses subdivided `PlaneGeometry` + grayscale height/depth `displacementMap` + `bumpMap` + `alphaTest: 0.5` so flat painted artwork (dragons on a jar, ornate facades, trusses) extrudes into physical 3D relief.
3. **Method C — True Cutout 3D Architecture (`the_daily_bean_cafe_3d.js`, `architectural_trio_3d.js`):**
   - Constructs walls with `THREE.Shape` + `.holes` + `ExtrudeGeometry` (`depth: 0.32m`) so windows and doors are real physical openings revealing recessed interior rooms, warm `PointLight` glow, and paired `_c.jpg` / `_h.jpg` PBR textures from `surface_materials_textures/`.

### 4.4 `exact_code_and_api_signatures`
```js
// projection_2d_to_3d_factory.js
export function projectUVsFromCamera(geometry, camera);
export function createProjectionMappedWorld(THREE, config);

// Illusion25DSceneBuilder.js
export function placeLayerAlongCameraRay(mesh, camera, distanceM, heightFillRatio);
export function applyCameraProjectionUVs(geometry, camera);
export function createReliefFacadeMesh(THREE, colorTex, depthTex, opts);
export function createGrounded2DCharacter(THREE, tex, heightM);

// Building and House Library
export function createArchitecturalTrio(THREE); // returns { buildParisianTownhouses, buildCraftsmanHouse, buildCobaltBlueHome }
export function createDailyBeanCafe3D(THREE, { texBasePath, anisotropy });
export function createPrattSteelTrussBridge3D(THREE, { texBasePath, deckY });
```

### 4.5 `why_it_looks_advanced_not_low_quality`
Combines real physical cutouts (`Shape.holes`), paired color+bump maps (`stone_c.jpg`/`stone_h.jpg`, `wood_c.jpg`/`wood_h.jpg`, `roof_c.jpg`/`roof_h.jpg`), riveted steel procedural CanvasTextures, and palette-tint overrides (`architectural_trio_3d.js`) so city blocks never look like cloned boxes.

### 4.6 `how_to_wire_it_into_a_new_scene`
- Only spawn buildings/props explicitly required by the shot plan (do NOT dump all library buildings into every scene).
- Pass `texBasePath: '../assets/surface_materials_textures/'` so PBR textures resolve cleanly.

### 4.7 `dependencies_and_connections`
Depends on `surface_materials_textures/` (`cobble`, `dirt`, `rock`, `roof`, `stone`, `wood` `_c.jpg` + `_h.jpg`).

### 4.8 `mandatory_guardrails_and_failure_modes`
- Never fake windows with flat painted rectangles on a solid box when a close-up/medium shot inspects the building.
- Never dump all 3 Trio buildings + Cafe into a bridge-over-water scene unless the plan calls for a shoreline town.

### 4.9 `what_must_never_be_rewritten_inline`
Never hand-build primitive box buildings or bare bar bridges inline; import from `Building and House Library/` or use `Illusion25DSceneBuilder.js`.

### 4.10 `current_status_and_conflicts`
- `Illusion25DSceneBuilder.js`, `projection_2d_to_3d_factory.js`, `Building and House Library/*`: **`PRODUCTION_READY`**.
- `city_25d_builder.js`: **`REFERENCE_ONLY`** (procedural Canvas2D city generator for wide establishing parks; use `Building and House Library` for hero/medium buildings).

---

## SUBSYSTEM 5: Environment & Foliage Factories (Terrain, Grass, Trees, Sky, Water)

### 5.1 `exact_folder_and_entry_files`
- **Terrain:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\terrain_heightmap_factory.js`
- **Grass (2 Complementary Systems):**
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\anime_grass_factory.js` (arched tapered blade ribbons + posterized cloud wind map)
  - `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\grass_card_instanced_factory.js` (1-draw-call `InstancedMesh` crossed grass cards)
- **Trees (3-Style System):**
  - Style 1 (Anime): `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\anime_tree_factory.js`
  - Style 2 (Ghibli Simon3D): `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\ghibli_tree_bush_factory.js`
  - Style 3 (Volumetric 2.5D Oak): `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\oak_25d_html_module.js`
- **Sky & Clouds:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\sky_3_methods_threejs.js` + `sky_3_tutorials_presets.json`
- **Water:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\ghibli_anime_water_factory.js` + `ghibli_water_config.json`
- **Archive Packs:** `RICKS CLIP MATTERIAL\ANIME_SKY_AND_CLOUDS_*`, `ANIME_STYLE_GRASSES_*`, `ANIME_STYLE_TREE_1_*`, `ANIME_STYLE_TREE_2_SIMON3D_*`, `GHIBLI_ANIME_WATER_*`.

### 5.2 `what_problem_it_solves`
Eliminates flat green planes, spiky neon-green grass triangles taller than characters, low-poly cone trees near camera, empty blue gradient skies, and muddy dark camo-blob water.

### 5.3 `how_it_works_step_by_step_a_to_z`
1. **Terrain (`terrain_heightmap_factory.js`):** Evaluates `sampleProceduralFbm` to displace terrain vertices and exposes `getGroundY(x, z)` so every character, tree, and prop snaps flush to terrain height; paints earthy meadow maps (`repeat(18, 18)`, `SRGBColorSpace`, `anisotropy: 8`).
2. **Grass (`anime_grass_factory.js` / `grass_card_instanced_factory.js`):** Generates curved needle-tapered blades (`createProceduralGrassTexture`) or arched ribbons (`buildAnimeBladeClumpGeometry`) in `InstancedMesh` with `createPosterizedCloudMap` wind-gust vertex displacement. Height clamped to `0.08m–0.18m` (`<= 12%` of character height).
3. **Trees (`anime_tree_factory.js`, `ghibli_tree_bush_factory.js`, `oak_25d_html_module.js`):**
   - Style 1 & 2 convert leaf silhouettes via luminance-to-alpha masks (`loadAnimeLeafMaskTexture` / `createCleanLeafClusterMask` 2×2 `512x512` atlas) on tapered `CatmullRomCurve3` trunks/roots (`buildTaperedTube`).
   - Style 3 (`createVolumetricOakTree`) builds root mounds, 5 flared root buttresses, tapered boughs, and volumetric leaf canopy clusters.
4. **Sky (`sky_3_methods_threejs.js`):** Provides 3 locked sky methods: `createMethod1ImagePlaneSky` (loaded sky JPG dome/backdrop), `createMethod2FakeGradientSky`, and `createMethod3ProceduralCloudSky` (GLSL FBM clouds + sun halo, `cloudCoverage >= 0.35` in daytime).
5. **Water (`ghibli_anime_water_factory.js`):** GLSL ocean shader using Voronoi `F2 - F1` edge-web caustics (never filled dark blobs), `shallow_hex` (`#3be8ff`) to `deep_hex` (`#0062e3`) depth gradient, `sparkle_strength`, `uRipples`, and horizon mist blend.

### 5.4 `exact_code_and_api_signatures`
```js
// terrain_heightmap_factory.js
export function sampleProceduralFbm(x, z);
export function createEarthyMeadowMaps(THREE);
// returns { mesh, getGroundY(x, z) }

// anime_grass_factory.js & grass_card_instanced_factory.js
export function createPosterizedCloudMap(THREE);
export function buildAnimeBladeClumpGeometry(THREE, opts);
export function createProceduralGrassTexture(THREE, width = 512, height = 512);
export function buildCrossedGrassTuftGeometry(THREE, cfg = {});

// trees
export function loadAnimeLeafMaskTexture(...); // anime_tree_factory.js (8 ARCHETYPES)
export function createCleanLeafClusterMask(...); // ghibli_tree_bush_factory.js
export function createVolumetricOakTree(THREE, { seed = 1, scale = 1.0 }); // oak_25d_html_module.js

// sky & water
export function createMethod1ImagePlaneSky(...);
export function createMethod2FakeGradientSky(...);
export function createMethod3ProceduralCloudSky(...);
export function createGhibliAnimeWater(THREE, cfg);
```

### 5.5 `why_it_looks_advanced_not_low_quality`
Luminance-to-alpha leaf cards catch directional sunlight and HDRI reflections without blocky polygon spheres; Voronoi `F2-F1` caustics and horizon fade give authentic Shinkai/Ghibli water.

### 5.6 `how_to_wire_it_into_a_new_scene`
1. Create terrain first and keep `getGroundY(x, z)`.
2. Respect `scene_choices.json` (must declare `tree_style` and `grass_style` before rendering, enforced by `ricks_gate.py`).
3. Keep low-poly LOD trees at `z <= -25m` (`low_poly_tree_min_camera_distance_m: 25.0`).
4. Do NOT place terrain + grass under a bridge-over-water shot unless the script specifies riverbanks!

### 5.7 `dependencies_and_connections`
Water and sky uniforms sync directly with `realistic_sun_shadow_rig.js` (`sunDir`, `timeOfDay`).

### 5.8 `mandatory_guardrails_and_failure_modes`
- `grass_height_m_max: 0.18` (never neon spikes > 35% of character height).
- Water specular/sun-glint intensity must be clamped so it doesn't blow out the entire frame into white flashlight glare.
- Daytime `cloudCoverage` between `0.35–0.50` (not 0% empty, not 90% overcast unless stormy).

### 5.9 `what_must_never_be_rewritten_inline`
Never write custom Voronoi blob shaders, `ConeGeometry` pine trees, or un-tapered spike grass inline.

### 5.10 `current_status_and_conflicts`
- All 6 factory modules + `oak_25d_html_module.js`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 6: Lighting, Shadows, HDRI PMREM & Time-of-Day Mood System

### 6.1 `exact_folder_and_entry_files`
- **Core Rig:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\realistic_sun_shadow_rig.js`
- **Config & Presets:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\lighting_shadows_config.json`
- **4K HDRI:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\kloppenheim_06_puresky_4k.exr` (plus `spruit_sunrise_4k.exr`, `rogland_moonlit_night_4k.exr` referenced in `visual_measurements_lock.json`)
- **Archive Pack:** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\REALISTIC_LIGHTING_AND_SHADOWS_*`

### 6.2 `what_problem_it_solves`
Fixes decoupled sun discs vs shadow angles, flat ambient lighting with zero key-to-fill contrast, missing HDRI environment reflections on foliage/props, and blown-out milky white highlights.

### 6.3 `how_it_works_step_by_step_a_to_z`
1. `sunDirectionFromAngles(azDeg, elDeg)` computes a single normalized `THREE.Vector3`.
2. `createSynchronizedSunShadowRig(THREE, renderer, scene, opts)` locks:
   - Visual sun disc position
   - `DirectionalLight` position + `2048x2048` `PCFSoftShadowMap` frustum
   - `HemisphereLight` sky/ground bounce
   - `ACESFilmicToneMapping` + `SRGBColorSpace`
   - `PMREMGenerator` `bakeReflections()` from the `.exr` HDRI (`envMapIntensity: 0.65–0.90`).
3. **Time-of-Day Palettes (`visual_measurements_lock.json`):** Switches `sky_top`, `sky_horizon`, `cloud`, `key_hex`, `fill_hex`, `rim_hex`, and HDRI across `daytime`, `sunset`, `evening_lantern`, and `night_moonlight`, keeping `key_to_fill_ratio_min >= 3.2`.

### 6.4 `exact_code_and_api_signatures`
```js
export function sunDirectionFromAngles(azimuthDeg, elevationDeg);
export function createSynchronizedSunShadowRig(THREE, renderer, scene, options = {});
// returns { sunLight, hemiLight, updateSun(azDeg, elDeg), bakeReflections(exrTex) }
```

### 6.5 `why_it_looks_advanced_not_low_quality`
Synchronizes key light, shadows, sky dome, water glints, and `PMREM` `.exr` reflections so characters, trees, and buildings share one cohesive cinematic light world.

### 6.6 `how_to_wire_it_into_a_new_scene`
Initialize `createSynchronizedSunShadowRig` right after creating `renderer` and `scene`, then pass its `sunDir` into sky, water, and `createGhibliLitSmokeMaterial`. Note: for ultra-fast draft previews (`render_5s_draft.py` with `?render=1`), heavy 4K EXR loading can be bypassed if using `sunset`/`daytime` fallback env, while full 1080p renders must load `.exr` PMREM.

### 6.7 `dependencies_and_connections`
Locked by `manifest_lock.json` and `visual_measurements_lock.json`.

### 6.8 `mandatory_guardrails_and_failure_modes`
- Never set `key_to_fill_ratio < 3.2` (causes flat washed-out scenes).
- Never render `MeshBasicMaterial` on lit puppets/props (bypasses the entire rig).

### 6.9 `what_must_never_be_rewritten_inline`
Never hand-roll disconnected `DirectionalLight` + `AmbientLight` without `createSynchronizedSunShadowRig`.

### 6.10 `current_status_and_conflicts`
- `realistic_sun_shadow_rig.js` + `lighting_shadows_config.json`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 7: Camera Consciousness, Curves, C++ Engine & Multi-Cam System

### 7.1 `exact_folder_and_entry_files`
- **Hard-Locked Continuous Spline Camera:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\core_modules\continuous_spline_camera_v2.js`
- **Camera Consciousness Skill:** `C:\Users\Acer\Desktop\ricks-clips-system\shorts_camera_consciousness_skill\` (`camera_curve_engine.js`, `validate_camera_timeline.py`, `failure_checklist.json`, `measured_13_shorts_profile.json`, `engines/CinematicGlideCamera.js`, `engines/camera_measurements_master_summary.json`, `github_camera_agents/*.md`)
- **Curve Editor & C++ Continuous Camera Skill:** `C:\Users\Acer\Desktop\ricks-clips-system\camera_curves_continuous_skill_clean\` (`editor-de-curvas/curvas.js`, `biblioteca.json`, `engine_camera_cpp/camera.hpp`, `compoe.hpp`, `historia.hpp`, `tempo.hpp`)
- **Framing Guardrails & Cinema Rig:** `C:\Users\Acer\Desktop\ricks-clips-system\test_25d_threejs\lib\SpatialFramingGuardrails.js`, `CinematicGlideCamera.js`
- **Director 60s Reference Implementation:** `C:\Users\Acer\Desktop\ricks-clips-system\crazy_60s_short\director_60s_timeline.js` (`evalCurveProfile`, `pico`, `pico_suave`, `freia_e_deriva`, `mola`, `estilingue`, `lut_glide`)

### 7.2 `what_problem_it_solves`
Prevents 4 fatal camera bugs: (1) slow theatrical 1-take drone drifts where Shorts viewers swipe away, (2) choppy isolated per-shot splines that snap/teleport, (3) buoyancy roll wobble (`roll_deg != 0`) & rubberband FOV lerping across cuts, and (4) camera clipping through terrain/bridges/characters.

### 7.3 `how_it_works_step_by_step_a_to_z`
1. **13-Shorts Empirical Baseline (`measured_13_shorts_profile.json`):** `median_shot_pacing_sec: 2.0s`, `motion_ratio_pct: 96.76%`, `trimmed_velocity_glide: 0.46`, `recommended_beat_range_sec: [1.5, 3.0]`.
2. **Unified Continuous Spline (`continuous_spline_camera_v2.js` + `camera_curve_engine.js`):** Builds ONE `CatmullRomCurve3` across beats (`buildSmoothCurve` + `smoothCurveSamples`) with `monotonicEase` and `computeHeroDistance(heroHeightM, fillRatio, fovDeg)` so hero screen fill hits `48%–62%` (medium) or `58%–72%` (closeup).
3. **Portuguese Curve Library (`curvas.js` + `biblioteca.json`):** Provides physics-verified `cubic-bezier` & damped-spring profiles (`pico`, `pico_suave`, `freia_e_deriva`, `mola`, `estilingue`, `lut_glide`) with `Curvas.abrir()`, `Curvas.ease()`, `Curvas.emendar()` (40% overlapping transitions).
4. **Spatial Framing Guardrails (`SpatialFramingGuardrails.js`):** Runs `enforce(camera, heroObject, ctx)` on every frame:
   - Terrain clearance clamp (`minClearanceM = 1.20m`)
   - Pitch clamp (`[-32°, +25°]`) & dead-level `up = (0, 1, 0)`
   - Velocity-driven lead room (`leadRoomFactor = 0.12`) & `aimHeightRatio = 0.65`
   - Dead-zone (`x: 0.15, y: [-0.10, 0.20]`) / hard-limit (`x: 0.72, y: [-0.45, 0.70]`) NDC clamping.
5. **Timeline Validator (`validate_camera_timeline.py`):** Checks JSON shot timelines against `failure_checklist.json` (`NO_BUOYANCY_WOBBLE`, `NO_SLOW_CINEMA_DRONE_DEFAULT`, `NO_POST_CUT_WHIP_SPAM`, `NO_RUBBERBAND_FOV_LERP`, `NO_GENERIC_LINEAR_A_TO_B`).

### 7.4 `exact_code_and_api_signatures`
```js
// continuous_spline_camera_v2.js
export function computeHeroDistance(heroHeightM, targetFillRatio, fovDeg);
export function createContinuousSequenceCamera(THREE, waypoints, opts);

// camera_curve_engine.js
export function buildSmoothCurve(THREE, points, tension);
export function smoothCurveSamples(samples, passes);
export function evalLutProgress(u, lut10Bin);
export function applyShortsShot(camera, shotSpec, u);

// SpatialFramingGuardrails.js
export class SpatialFramingGuardrails {
  computeHeroAimPoint(heroObject, heroVelocityVec3, cameraPos);
  enforce(camera, heroObject, ctx);
}

// CinematicGlideCamera.js
export function getMaxAngularSpeedDegPerSec(focalLengthMm, baseSpeedAt24mm = 60.0);
export function asymmetricWhipToDrift(u, power = 3.2, driftTailWeight = 0.20);
export function keyframeLockedSmoothFrames(rawFrames, lockedFrameIndices = [], passes = 55, pinStrength = 1.0);
export class HierarchicalCinemaRig { ... }
```

### 7.5 `why_it_looks_advanced_not_low_quality`
Fast whip arrivals (`pico`) smoothly settle into calm readable holds (`0.46` trimmed velocity glide) with zero horizon wobble, exact Box3 headroom, and zero foreground occlusion between camera and subject.

### 7.6 `how_to_wire_it_into_a_new_scene`
1. Define beat keyframes (`~1.5–3.0s` per beat) using `computeHeroDistance`.
2. Evaluate position/target via `createContinuousSequenceCamera` + `evalCurveProfile` (`curvas.js` / `director_60s_timeline.js`).
3. Call `guardrails.enforce(camera, activeHero, { getGroundHeightFn })` at the end of `window.__seek(frame)`.

### 7.7 `dependencies_and_connections`
Locked by `manifest_lock.json`, `validate_camera_timeline.py`, and `ricks_gate.py`.

### 7.8 `mandatory_guardrails_and_failure_modes`
- **NEVER** lerp `camera.fov` across hard cuts (`NO_RUBBERBAND_FOV_LERP`); snap FOV and call `camera.updateProjectionMatrix()`.
- **NEVER** add `Math.sin(t)` roll/buoyancy wobble (`NO_BUOYANCY_WOBBLE`).
- **NEVER** use `curveCache.get(shot)` per-shot isolated splines (`BAN_ISOLATED_SHOT_SPLINE`).

### 7.9 `what_must_never_be_rewritten_inline`
Never replace `SpatialFramingGuardrails` or `createContinuousSequenceCamera` with raw `pos.lerpVectors(A, B, u); camera.lookAt(hero)`.

### 7.10 `current_status_and_conflicts`
- `continuous_spline_camera_v2.js`, `camera_curve_engine.js`, `SpatialFramingGuardrails.js`, `curvas.js`: **`PRODUCTION_READY`**.
- `engine_camera_cpp/*.hpp`: **`REFERENCE_ONLY`** (standalone C++ reference implementation of the same Gaussian-smoothed keyframe camera & Bezier curves).
- `CinematicGlideCamera.js`: **`PRODUCTION_READY`** (for hierarchical rig & `keyframeLockedSmoothFrames`, but must be driven by Shorts `~2.0s` beats, NOT slow 60s one-take drone mode).

---

## SUBSYSTEM 8: VFX & Global Wind Simulation (Rain, Cloth, Oil, Smoke)

### 8.1 `exact_folder_and_entry_files`
- **Core Module:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\core_modules\storm_vfx_and_cloth_v2.js`

### 8.2 `what_problem_it_solves`
Replaces blocky `BoxGeometry` rain cubes, static stiff flags, flat unlit smoke circles, and raw `ConeGeometry` energy/oil beams with custom GLSL shaders and instanced streaks.

### 8.3 `how_it_works_step_by_step_a_to_z`
1. `createStormRainStreaks`: Allocates an `InstancedMesh` of `PlaneGeometry(0.012, 1.35)` with `AdditiveBlending` and slanted wind velocity.
2. `createWindClothMaterial`: Custom vertex-shader displacement on flag/sail meshes pinned at `uv.y = 1` (mast/pole edge) with traveling sine-wave flutter.
3. `createGlossyOilStream`: Builds a `TubeGeometry` with an amber Fresnel GLSL shader for glossy liquid pouring/streams.
4. `createGhibliLitSmokeMaterial`: Mood-tinted soft lit smoke shader synchronized with `sunDir` so smoke catches sunset/day/night light instead of looking like flat grey discs.

### 8.4 `exact_code_and_api_signatures`
```js
export function createStormRainStreaks(THREE, count, bounds);
export function createWindClothMaterial(THREE, tex, opts);
export function createGlossyOilStream(THREE, curve, radius);
export function createGhibliLitSmokeMaterial(THREE, sunDir, moodColor);
```

### 8.5 `why_it_looks_advanced_not_low_quality`
Uses Fresnel rim shaders, additive motion-stretched rain planes, and directional light-aware smoke rather than primitive boxes and cones.

### 8.6 `how_to_wire_it_into_a_new_scene`
Update `uTime = frame / 30` uniform on all returned materials/instanced meshes inside `window.__seek(frame)`.

### 8.7 `dependencies_and_connections`
Locked in `manifest_lock.json`. Checked by `ricks_gate.py` & `enforce_gate.py`.

### 8.8 `mandatory_guardrails_and_failure_modes`
- `BAN_CUBE_RAIN`: `BoxGeometry(0.025, 0.65, 0.025)` is strictly banned.
- `BAN_PRIMITIVE_ENERGY_CONE`: `ConeGeometry(0.85, 16.0)` is strictly banned.

### 8.9 `what_must_never_be_rewritten_inline`
Never hand-code cube rain or unlit `MeshBasicMaterial` smoke/oil/sails.

### 8.10 `current_status_and_conflicts`
- `storm_vfx_and_cloth_v2.js`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 9: Pre-Render QA Validators, Forensics & Hard-Lock Gates

### 9.1 `exact_folder_and_entry_files`
- **Hard-Lock Gate (Active):** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\ricks_gate.py`
- **Lock Manifests & Rules:**
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\manifest_lock.json` (28 SHA-256 locked files)
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\visual_measurements_lock.json`
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\texture_registry.json`
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\scene_choices.json`
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\FLOATING_LIMBS_CHECKLIST.md`
  - `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\MASTER_CHARACTER_ANIMATION_CHECKLIST.md`
- **Forensic Audit Pack (Original Gate & Checklists):** `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\FORENSIC_AUDIT_AND_CHECKLIST_PACK\` (`enforce_gate.py`, `00..05_*.md`, `06_MACHINE_READABLE_CHECKLIST_AND_MEASUREMENTS.json`, `locked_module_hashes.json`)
- **Video-Level Quantitative Checker (`measure.py` + `compare.py`):** `C:\Users\Acer\Desktop\ricks-clips-system\ricks-clips-checker\scripts\` (`measure.py`, `compare.py`, `camera_glide_checks.py`, `character_visual_parity_checks.py`, `framing_guardrail_checks.py`, `illusion_25d_checks.py`, `motion_lib.py`, `patterns.py`, `reference.py`, `transcribe.py`)

### 9.2 `what_problem_it_solves`
Turns soft Markdown checklists (which coding agents ignore) into **executable zero-credit build gates** (`~0.2s` static check before Playwright launches) plus **post-render empirical measurement** against 10–13 real Rick's Clips Shorts.

### 9.3 `how_it_works_step_by_step_a_to_z`
1. **Pre-Render Static Gate (`ricks_gate.py` / `enforce_gate.py`):**
   - Verifies SHA-256 hashes of all 28 locked modules in `manifest_lock.json` (detects tampering/simplification).
   - Verifies `texture_registry.json` and `scene_choices.json` (`tree_style`, `grass_style` must be explicitly chosen).
   - Scans target scene HTML/JS against 11 `HARD_BANS` regexes (`MeshBasicMaterial`, uniform `lineWidth = 4.8`, `mouthB` hard-pop, `showFenceProp`, cube rain, cone beams, `curveCache.get(shot)`, etc.) and 14 `REQUIRED_IMPORTS`.
   - Exits `1` immediately if ANY check fails, blocking `render_5s_clip.py`.
2. **Post-Render Quantitative Audit (`measure.py` -> `compare.py`):**
   - `measure.py` decodes `.mp4` onto a `540x960 @ 24fps` grid, masks captions, computes block phase-correlation global motion (`motion_lib.py`), held-frame update rates, shot cuts, luma/contrast/saturation/hue distributions, edge density, and `ffmpeg ebur128` LUFS/LRA.
   - `compare.py` compares all metrics against the 10-video / 164-shot Rick's Clips reference range and outputs `report.md`, `report.json`, and `to_judge.md`.

### 9.4 `exact_code_and_api_signatures`
```bash
# Pre-render gate (exit 0 or 1)
python C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\ricks_gate.py <scene.html>

# Post-render empirical measurement & comparison
python C:\Users\Acer\Desktop\ricks-clips-system\ricks-clips-checker\scripts\measure.py <video.mp4> --out gauge-out
python C:\Users\Acer\Desktop\ricks-clips-system\ricks-clips-checker\scripts\compare.py gauge-out
```

### 9.5 `why_it_looks_advanced_not_low_quality`
Prevents regressions before spending render time/credits, and quantitatively catches flat contrast, stalled cameras, green-heavy palettes, or non-moving shots after render.

### 9.6 `how_to_wire_it_into_a_new_scene`
`render_5s_clip.py` invokes `ricks_gate.py` automatically at startup. Always run `ricks_gate.py` first after editing any scene.

### 9.7 `dependencies_and_connections`
`ricks_gate.py` depends on `manifest_lock.json`, `texture_registry.json`, `scene_choices.json`. `measure.py` depends on `ffmpeg`, `ffprobe`, `numpy`, `scipy`, `pandas`, `Pillow`.

### 9.8 `mandatory_guardrails_and_failure_modes`
- Never add an auto-retry loop around `ricks_gate.py` failures (wastes credits); stop and report the exact `FILE:LINE` violation.

### 9.9 `what_must_never_be_rewritten_inline`
Never disable or edit `HARD_BANS` or `manifest_lock.json` to bypass a failing gate.

### 9.10 `current_status_and_conflicts`
- `ricks_hard_lock/ricks_gate.py`: **`PRODUCTION_READY`** (newer, supersedes `FORENSIC_AUDIT_AND_CHECKLIST_PACK/enforce_gate.py`, which is **`REFERENCE_ONLY`**).
- `ricks-clips-checker/scripts/measure.py` & `compare.py`: **`PRODUCTION_READY`**.

---

## SUBSYSTEM 10: Render, Deterministic Seek, SRT/Timings & FFmpeg Audio Mux Pipeline

### 10.1 `exact_folder_and_entry_files`
- **Production 5s (1080×1920 @ 30fps, Gate-Locked):** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\render_5s_clip.py`
- **Ultra-Fast 5s Draft Preview (540×960 @ 30fps, `ultrafast`):** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\render_5s_draft.py`
- **Full 60s Multi-Worker Renderer (3 Workers, 1800 frames):** `C:\Users\Acer\Desktop\ricks-clips-system\crazy_60s_short\render_60s_mp4.py`
- **Scene Contract Template:** `C:\Users\Acer\Desktop\ricks-clips-system\ricks_hard_lock\scene_scaffold_template.html`
- **Audio & Remotion Timeline Pipeline:** `C:\Users\Acer\Desktop\ricks-clips-system\cartoon_short_10s\audio\mix.py`, `timeline.py`, `dsp.py`, `sfx.py`, `music.py`, `src/index.ts`, `src/Root.tsx`

### 10.2 `what_problem_it_solves`
Browser-real-time recording drops frames and lags on heavy Three.js shaders/4K EXRs. Deterministic `window.__seek(frame)` + Playwright PNG pipe to FFmpeg guarantees frame-accurate `30fps` output synced to `.srt` / `words.json` audio beats.

### 10.3 `how_it_works_step_by_step_a_to_z`
1. **Local HTTP Server:** Spins up `ThreadingHTTPServer` on `127.0.0.1:0` rooted at `SYS_ROOT`.
2. **Playwright Headless Chromium:** Launches with `--use-gl=angle --use-angle=d3d11 --enable-webgl` (or `swiftshader` in `render_5s_draft.py` with `?render=1`).
3. **Readiness Handshake:** Waits for `window.__READY__ === true && typeof window.__seek === 'function'`.
4. **Deterministic Frame Loop:** Evaluates `window.__seek(f)` for each frame `f` (`f / 30` seconds), waits `requestAnimationFrame`, captures PNG (`page.screenshot` or `canvas.screenshot`), and pipes directly into `ffmpeg -f image2pipe -vcodec png -r 30 -i -` (`libx264`, `yuv420p`, `-g 30`).
5. **Audio Mixing & Muxing:**
   - `cartoon_short_10s/audio/mix.py` mixes voice + ducked music (`DUCK_DB = -3.0` keyed by `words.json`) + synthesized SFX to `-15.0 LUFS` and `<= -1.2 dBTP`.
   - For Three.js MP4s with external `.mp3` narration, FFmpeg muxes the audio track (`-i video.mp4 -i audio.mp3 -c:v copy -c:a aac -shortest`)—note that `render_5s_clip.py` currently passes `-an` (silent) and requires an FFmpeg audio-mux step or `-ss <start_sec> -t 5` slice for 5s `.mp3` sync.

### 10.4 `exact_code_and_api_signatures`
```bash
# 5s Gate-Locked 1080p Render
python render_5s_clip.py <scene.html> <out.mp4> [start_frame=0] [num_frames=150]

# 5s Ultra-Fast 540p Draft Render
python render_5s_draft.py <scene.html> <out.mp4> [start_sec=0] [duration_sec=5]
```
Scene HTML contract:
```js
window.__READY__ = true;
window.__seek = (frame) => { /* deterministic update at t = frame / 30 */ };
```

### 10.5 `why_it_looks_advanced_not_low_quality`
Zero dropped frames, zero screen-recording compression artifacts, crisp `CRF 16–20` `yuv420p` output, and exact `1/30s` audio-visual alignment.

### 10.6 `how_to_wire_it_into_a_new_scene`
Start from `scene_scaffold_template.html` so `window.__READY__` and `window.__seek(frame)` are always exposed cleanly. When an `.mp3` + `.srt` is provided, slice the 5s audio segment (`ffmpeg -ss <start> -t 5 -i voice.mp3 ...`) and mux it into the rendered 5s clip.

### 10.7 `dependencies_and_connections`
Requires Python `playwright`, `ffmpeg`, and `ricks_gate.py` (for `render_5s_clip.py`).

### 10.8 `mandatory_guardrails_and_failure_modes`
- `render_5s_clip.py` currently passes `-an`; **NEEDS_PATCH** if expected to automatically mux an optional `--audio <file.mp3>` argument without a manual `ffmpeg` command.
- Always test a **5-second clip (`150` frames)** first and get user sign-off before running full 60s renders.

### 10.9 `what_must_never_be_rewritten_inline`
Never use `MediaRecorder` in the browser or `time.sleep` loops for video capture.

### 10.10 `current_status_and_conflicts`
- `render_5s_clip.py`: **`NEEDS_PATCH`** (production-ready for silent 1080p gated render, needs optional `--audio` + `-ss` mux flag so `.mp3` narration is never forgotten).
- `render_5s_draft.py`: **`PRODUCTION_READY`** (fast 540×960 draft preview).
- `render_60s_mp4.py`: **`PRODUCTION_READY`** (3-worker parallel 60s renderer).

---

## SUBSYSTEM 11: Remaining Folders, Multi-Agent Specs, Reference Datasets & Archive Packs

Every remaining directory found in the recursive scan is accounted for below:

| Folder / File | Purpose & Contents | Status |
| :--- | :--- | :--- |
| `ricks-clips-system/agents/` | 8-agent specialist spec system (`01_reference_oracle` through `12_visual_fidelity_judge`) + 5 `SPEC_*.md` rulebooks (`ENVIRONMENT_3D_STYLE`, `CHARACTER_RIG_AND_FX`, `CAMERA_AND_MOTION_GRAMMAR`, `V2_GLSL_AND_DRONE_UPGRADE`, `COLOR_SEPARATION_AND_SURFACE_LOGIC`). | **`REFERENCE_ONLY`** (authoritative design specs; enforced in code via `ricks_gate.py`). |
| `ricks-clips-system/REF_MICRO_DATASET/` | Empirical reference PNGs & JSON measurements (`01_lights` through `11_audio_and_pacing`, `reference_pngs/` from `ancient_jar`, `gambling_law`, `grave_bell`, `idea_zone`, `japan_job`, `storm_oil`). | **`REFERENCE_ONLY`** (ground-truth visual/numeric targets). |
| `ricks-clips-system/onetake_skill/` | Launch/motion-film skill (`SKILL.md`, `lib/motion.js`, `lib/ui_kit.js`, `scripts/analyze_ref.py`, `sfx_palette.py`) for kinetic typography & carry-motion cuts. | **`REFERENCE_ONLY`** (source of `CAMERA_GLIDE_MASTER_SPEC.md` & motion principles). |
| `ricks-clips-system/skills/director_training_gus_tales/` | `extract_5_gus_tales_director_data.py` — extracts pixel-level director telemetry from 5 reference Shorts into `gus_tales_extracted_data/`. | **`REFERENCE_ONLY`**. |
| `ricks-clips-system/scripts/` | `build_mother_chod_rig.py`, `build_ricks_character_rig.py`, `character_rig_checks.py` — early Python PNG-part rig builders for `RicksProceduralCharacter.js`. | **`DEPRECATED_DUPLICATE`** (superseded by `puppet_studio_verbatim_v2.js` & `puppet_v4_actor.js`). |
| `ricks-clips-system/ancient_king_25d_complete_package/` | Early 20s/25s prototype (`ancient_king_rig_manifest.json`, `prepare_tree_25d.py`, `render_king_*.py`). | **`DEPRECATED_DUPLICATE`** (superseded by `ricks_hard_lock/`). |
| `ricks-clips-system/cartoon_short_10s/` | Remotion + Three.js project ("The Bridge That Fell for a Song") with full procedural Python audio/music/SFX DSP pipeline (`audio/mix.py`, `dsp.py`, `sfx_gen.py`). | **`PRODUCTION_READY`** (for Remotion/DSP audio mixing; Three.js scene pipeline superseded by `ricks_hard_lock/`). |
| `yt prograssive/src/` | Vite + Three.js interactive graphics lab (`main.js`, `toon_renderer.js`, `fx.js`, `graphics_lab.js`) for live shader/lighting/tod testing. | **`PRODUCTION_READY`** (interactive sandbox). |
| `yt prograssive/tools/` | External helper repos (`Agent-Reach-main`, `claude-video-main`). | **`REFERENCE_ONLY`**. |
| `RICKS CLIP MATTERIAL/surface_materials_textures/` | 12+ paired PBR textures (`cobble`, `dirt`, `rock`, `roof`, `stone`, `wood` `_c.jpg` color + `_h.jpg` height/bump). | **`PRODUCTION_READY`** (mirrored in `ricks-clips-system/assets/surface_materials_textures/`). |
| `RICKS CLIP MATTERIAL/*.zip` & `*.blend.zip` | Master backup ZIP archives of all skills, checklists, 60 men's & 30 women's torso wraps, and 4 Blender `.blend` asset packs. | **`REFERENCE_ONLY`** (source archives). |

---

## FINAL END-TO-END PRODUCTION PIPELINE FLOWCHART

```text
[1. INPUTS]
  Raw Script + Voiceover (.mp3) + Word-by-Word (.srt / words.json)
        │
        ▼
[2. DIRECTOR & ASSET PLAN]
  - Split into 1.5s–3.0s beats (measured_13_shorts_profile.json)
  - Lock required_assets ONLY (no unrequested city dumps!)
  - Pick scene_choices.json: tree_style (anime | ghibli | oak), grass_style, time_of_day
  - Pick exact characters from puppet_studio_verbatim_v2.js (classic 7) OR puppet_v4_actor.js (M01-M20 / F01-F20)
        │
        ▼
[3. MODULAR 3D/2.5D SCENE ASSEMBLY (from scene_scaffold_template.html)]
  ├── World & Lighting: realistic_sun_shadow_rig.js + sky_3_methods_threejs.js + terrain_heightmap_factory.js
  ├── Foliage & Water: anime_grass_factory.js / grass_card_instanced_factory.js (<=0.18m) + ghibli_anime_water_factory.js
  ├── Hero Props & Buildings: Building and House Library/ OR Illusion25DSceneBuilder.js (NO primitive boxes/bars)
  ├── Characters: puppet_studio_verbatim_v2.js / puppet_v4_actor.js + puppet_animation_engine.js + modular_face_expression_engine.js
  │     (variable-width #241726 ink, 4f blink, 4f eyes-first lead, expression-change-only bounce, staggered bystanders)
  ├── Camera: continuous_spline_camera_v2.js + curvas.js (pico/freia_e_deriva/mola) + SpatialFramingGuardrails.js
  └── VFX: storm_vfx_and_cloth_v2.js (rain streaks, wind cloth, Fresnel oil, lit smoke)
        │
        ▼
[4. ZERO-CREDIT HARD GATE]
  python ricks_hard_lock/ricks_gate.py <scene.html>
  ├── Exit 1 (FAIL) ──► STOP immediately, fix exact FILE:LINE violation (NO auto-retry loop)
  └── Exit 0 (PASS)
        │
        ▼
[5. 5-SECOND PROOF CLIP FIRST (150 frames @ 30fps)]
  python ricks_hard_lock/render_5s_clip.py <scene.html> clip1_5s_silent.mp4 0 150
  ffmpeg -y -i clip1_5s_silent.mp4 -ss 0 -t 5 -i voice.mp3 -c:v copy -c:a aac -shortest clip1_5s.mp4
        │
        ▼
[6. EMPIRICAL & VISUAL QA]
  python ricks-clips-checker/scripts/measure.py clip1_5s.mp4 --out gauge-clip1
  python ricks-clips-checker/scripts/compare.py gauge-clip1
  User reviews 5s clip ──► Approve? ──► Proceed to next 5s chunk / full render_60s_mp4.py + FFmpeg audio mux
```
