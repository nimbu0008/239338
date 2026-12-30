# Ricks Clips Complete Master Asset, Texture, Skill & Engine Catalog

**Purpose of This Document:**  
You (Gemini) cannot receive dozens of folders, 4K `.blend`/`.exr` packs, and `.zip` archives inside a single chat upload. This master reference documents **every folder, subfolder, texture pair, 3D/2.5D skill pack, camera curve engine, character rig, facial expression matrix, audit checklist, and runtime factory** across both:
1. `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\` (Raw Assets, Guides, Skill Packs, 4K Textures & HDRIs)
2. `C:\Users\Acer\Desktop\ricks-clips-system\` (Working Three.js / Playwright / Python Production Engine)

All file names, counts, and pairings below are verified directly from disk.

---

## Quick Inventory Totals

- **`C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\`**:
  - **3 subfolders** (`surface_materials_textures`, `FORENSIC_AUDIT_AND_CHECKLIST_PACK`, and `FORENSIC_AUDIT_AND_CHECKLIST_PACK\07_CORRECTED_REFERENCE_MODULES`)
  - **37 top-level files** (`.md` guides, `.zip` skill packs, 4K `.blend.zip` asset packs, 4K `.exr` HDRIs, `.html` viewer)
  - **12 files** inside `surface_materials_textures\` (6 paired PBR albedo + height maps)
  - **12 files** inside `FORENSIC_AUDIT_AND_CHECKLIST_PACK\` (audit reports, JSON rules, `enforce_gate.py`, and 3 corrected JS modules)
- **`C:\Users\Acer\Desktop\ricks-clips-system\`**:
  - **18 major subfolders** (holding runtime Three.js factories, extracted textures, character rigs, camera curve datasets, animation engines, QA checkers, and reference studies)
  - **Top-level interactive HTML viewers, Python render scripts, production specs, and reference `.mp4` shorts**

---

## PART 1 — `C:\Users\Acer\Desktop\RICKS CLIP MATTERIAL\` (Complete File-by-File Breakdown)

### 1.1 Subfolder: `surface_materials_textures\` (12 Files — 6 Paired Material Sets)
*Why it exists:* Extracted from the `cartoon-shorts-skill` material library so Three.js scenes have crisp, tileable ground, wall, cliff, and roof detail instead of flat solid colors.  
*How they pair together:* Every material has **two matching `.jpg` files**:
- `*_c.jpg` = **Color / Albedo map** (goes into `map` with `THREE.SRGBColorSpace`)
- `*_h.jpg` = **Height / Bump map** (goes into `bumpMap` or `displacementMap` to carve 3D cracks, seams, and depth)

| Pair | Color File | Height/Bump File | What It Is & Where to Use It |
| :--- | :--- | :--- | :--- |
| **Cobblestone** | `cobble_c.jpg` | `cobble_h.jpg` | Town squares, plazas, harbor decks, stone streets |
| **Dirt** | `dirt_c.jpg` | `dirt_h.jpg` | Village paths, farm roads, muddy trails, terrain transition |
| **Rock** | `rock_c.jpg` | `rock_h.jpg` | Cliffs, boulders, mountain slopes, harbor breakwaters |
| **Roof** | `roof_c.jpg` | `roof_h.jpg` | Pagoda roofs, medieval/town house tiles |
| **Stone** | `stone_c.jpg` | `stone_h.jpg` | Building foundations, shrine pedestals, castle walls, bridge piers |
| **Wood** | `wood_c.jpg` | `wood_h.jpg` | Ship hulls/decks, timber shops, piers, docks, crates, fences |

---

### 1.2 Subfolder: `FORENSIC_AUDIT_AND_CHECKLIST_PACK\` (12 Files — Quality Enforcement & Fixes)
*Why it exists:* Created after auditing `ricks_clips_crazy_60s_1080p.mp4` to permanently stop AI agents from taking shortcuts (flat unlit characters, uniform outlines, crab walks, hard camera cuts, low-poly primitive props, cube rain, rigid flags).

- `00_MASTER_INDEX_AND_MANIFEST.md` — Hub connecting all reports, timestamp lookup (`0:00–0:54`), and 6-gate pre-flight order.
- `01_CHARACTER_FIDELITY_OUTLINE_SHADOW_AND_HTML_RULE.md` — Proves why characters looked tiny/flat/even-outlined, why shadows disappeared, and defines the **strict HTML Viewer Allowlist/Denylist** (lift only character contours/outline/slide; never demo props or demo loops).
- `02_ANIMATION_WALK_EXPRESSIONS_AND_MODULAR_108_FACES.md` — Explains crab-walk cause, invisible breathing, missing `mouthA → mouthB` bounce interpolation, and baked prop bugs.
- `03_CAMERA_CONTINUOUS_GLIDE_VS_HARD_CUTS_REPORT.md` — Explains why isolated per-shot splines and `isCut: true` teleports felt choppy compared to the `96.76%` continuous moving benchmark.
- `04_2D_TO_3D_HERO_PROPS_AND_INTERIOR_PIPELINE.md` — Mandates 2D-to-3D relief/normal/displacement conversion for hero props & interiors instead of raw `BoxGeometry`/`SphereGeometry`/`LatheGeometry`.
- `05_VFX_WATER_OIL_RAIN_SMOKE_CLOTH_AND_LIGHTING.md` — Fixes dead lamps (missing `PointLight`), cube rain, hose oil stream, rigid flags, transparent tsunami slab, and unlit night smoke.
- `06_MACHINE_READABLE_CHECKLIST_AND_MEASUREMENTS.json` — Numeric targets and banned code patterns for automated checking.
- `enforce_gate.py` — Hard pre-render Python gate that scans scene `.html`/`.js` files and **exits with code `1`** (blocking render) if any banned shortcut or missing import is found.
- `locked_module_hashes.json` — SHA-256 checksums locking the 3 reference modules below against silent rewrites.
- `07_CORRECTED_REFERENCE_MODULES\`:
  - `continuous_spline_camera_v2.js` — Unified continuous `CatmullRomCurve3` camera rig + `computeHeroDistance()` screen-fill helper.
  - `puppet_lit_variable_outline_v2.js` — Shadow-side-thick plum outline drawer, scene-lit puppet material (`MeshLambertMaterial`), and heading-aligned stride (zero crab walk).
  - `storm_vfx_and_cloth_v2.js` — Thin additive rain streaks, wind-driven cloth/sail shader, glossy flowing amber oil stream, and lighting-reactive dark Ghibli smoke.

---

### 1.3 Skill Packs & Agent Guides (Paired `.md` + `.zip` Modules)
*Why they exist:* Each pair documents **how to build one visual pillar**, lists exact mistakes never to repeat, and ships working Three.js factory code + config JSON inside the `.zip`.

1. **Terrain & Land:**
   - `TERRAIN_AND_LAND_SKILL_PACK.zip` — Heightmap terrain generator (`terrain_heightmap_factory.js`), biome splatting config, and mistake checklist.
2. **Anime Grass:**
   - `ANIME_STYLE_GRASSES_GUIDE_FOR_AGENT.md` + `ANIME_STYLE_GRASSES_SKILL_PACK.zip` (+ `.url` shortcut) — Reference-matched Ghibli instanced ribbon grass with normal transfer, cel-shaded cloud shadow islands, wind waves, and strict rule keeping grass ankle-height (`0.14–0.30m`) below puppets.
3. **Anime Tree Style 1 (Procedural Branching & Archetypes):**
   - `ANIME_STYLE_TREE_1_GUIDE_FOR_AGENT.md` + `ANIME_STYLE_TREE_1_SKILL_PACK.zip` — Multi-archetype procedural anime trees (`spreadingOak`, `ancient`, `windswept`, `tallUpright`) with real tapered trunks/branches, irregular foliage clusters, and anti-broccoli/anti-palm checklists.
   - `2.5D Oak Tree Element Viewer.html` — Standalone browser viewer to inspect and test 2.5D oak tree rendering.
4. **Anime Tree Style 2 (Simon 3D Ghibli Foliage, Bushes & Hedges):**
   - `ANIME_STYLE_TREE_2_SIMON3D_GUIDE_FOR_AGENT.md` + `ANIME_STYLE_TREE_2_SIMON3D_SKILL_PACK.zip` — Fluffy cel-shaded foliage clusters, bushes, and hedges using clean leaf alpha masks (`Leave_alpha_2 copy.png`) with wind sway and contact shadows.
5. **Sky, Clouds & Reflections:**
   - `ANIME_SKY_AND_CLOUDS_GUIDE_FOR_AGENT.md` + `ANIME_SKY_AND_CLOUDS_SKILL_PACK.zip` + `SKY_CLOUDS_AND_REFLECTIONS_SKILL_PACK.zip` — 3 sky methods (`sky_3_methods_threejs.js`), time-of-day mood transitions (`morning`, `midday`, `sunset`, `night`), crisp painterly cloud edge softness, and reflection syncing.
6. **Lighting & Shadows:**
   - `REALISTIC_LIGHTING_AND_SHADOWS_GUIDE_FOR_AGENT.md` + `REALISTIC_LIGHTING_AND_SHADOWS_SKILL_PACK.zip` — Synchronized directional sun/moon key light, `PCFSoftShadowMap`, `PMREM` environment reflections, `Key:Fill >= 3:1`, and anti-milky-fog rules.
7. **Ghibli & Anime Water:**
   - `GHIBLI_ANIME_WATER_GUIDE_FOR_AGENT.md` + `GHIBLI_ANIME_WATER_SKILL_PACK.zip` — Custom GLSL ocean/lake shader (`ghibli_anime_water_factory.js`) with turquoise-to-cobalt depth gradient, `F2-F1` edge caustics (no camo blobs), shoreline foam ring, sun sparkle path, and ripple triggers.
8. **2D-to-3D Buildings & Interiors:**
   - `2D_TO_3D_BUILDINGS_INTERIORS_GUIDE_FOR_AGENT.md` + `2D_TO_3D_BUILDINGS_INTERIORS_SKILL_PACK.zip` — Camera projection mapping (`projection_2d_to_3d_factory.js`) and relief facade extrusion (`Illusion25DSceneBuilder.js`) to turn flat 2D building/room illustrations into navigable 3D spaces.
9. **Modular Facial Expressions (108-Face Matrix):**
   - `MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md` + `MODULAR_FACIAL_EXPRESSIONS_108_SKILL_PACK.zip` — 6 base expression parts mixed into **108 expressions** (`EXP_001`–`EXP_108`), `1.32×` mobile exaggeration, 4-frame periodic blinking, 4-frame eyes-move-first lead, and `easeOutBounceBack` (`1.18`) morph transitions.
10. **Character Animation & IK:**
    - `Ricks_clip_character_animation_package.zip` + `RICKS_CLIPS_CHARACTER_ANIMATION_AND_108_FACES_PACK.zip` — 2-bone IK solver (`puppet_ik_solver.hpp`, `puppet_animation_engine.js/.py`), action choreography specs (`animations_master_spec.json`), and bad-code checklist.
11. **Camera Grammar & Continuous Curves:**
    - `SHORTS_CAMERA_CONSCIOUSNESS_AGENT_PACK.zip` — Fast explainer pacing rules (`1.5–3.0s` beats, `96.76%` moving ratio, impact `KICKS`, 2m lens clearance, `measured_13_shorts_profile.json`).
    - `camera_curves_continuous_skill_clean.zip` — Real Bezier camera easing profiles (`curvas.js`: `pico`, `pico_suave`, `freia_e_deriva`, `mola`, `estilingue`) and continuous `CatmullRomCurve3` engine (`camera_curve_engine.js`).
12. **Archive Snapshot:**
    - `forensic_audit_checklists_v2_complete.zip` — Earlier compressed backup of forensic audit checklists.

---

### 1.4 High-Resolution 4K `.blend.zip` Packs & `.exr` Sky HDRIs (11 Files)
*Why they exist:* Source 4K photoreal/stylized Blender materials, foliage cards, rocky terrain displacement maps, and 360° EXR sky lighting maps downloaded as raw high-resolution material sources (extracted textures are placed in `ricks-clips-system\assets\` for fast Three.js loading).

| File | Category | What It Provides |
| :--- | :--- | :--- |
| `crystalline_iceplant_4k.blend.zip` | 4K Foliage | Ground cover plant albedo & alpha textures |
| `flower_empodium_4k.blend.zip` | 4K Flowers | Yellow star-shaped Empodium flower 4K diffuse + alpha |
| `flower_gazania_4k.blend.zip` | 4K Flowers | Orange/gold Gazania flower 4K diffuse + alpha |
| `tree_small_02_4k.blend.zip` | 4K Tree | Small tree bark, branch, and leaf 4K diffuse/normal/rough/alpha maps |
| `rocky_terrain_02_4k.blend.zip` | 4K Terrain | Rocky hillside diffuse + displacement maps |
| `rocky_terrain_03_4k.blend.zip` | 4K Terrain | Alternate rocky ground diffuse + displacement + specular maps |
| `metal_plate_4k.blend.zip` | 4K Metal | Clean industrial/vault metal plate PBR maps |
| `metal_plate_02_4k.blend.zip` | 4K Metal | Secondary patterned metal plate PBR maps |
| `rusty_metal_04_4k.blend.zip` | 4K Metal | Weathered/rusty metal PBR maps (ships, tins, hinges) |
| `rusty_metal_05_4k.blend.zip` | 4K Metal | Alternate corroded metal PBR maps |
| `kloppenheim_06_puresky_4k.exr` | 4K HDRI | Bright clear daytime sky IBL environment |
| `spruit_sunrise_4k.exr` | 4K HDRI | Warm golden sunrise/sunset sky IBL environment |
| `rogland_moonlit_night_4k.exr` | 4K HDRI | Cool moonlit night sky IBL environment |

---

## PART 2 — `C:\Users\Acer\Desktop\ricks-clips-system\` (Master System Breakdown)

This is the **active workspace** where HTML scenes, Python/Playwright renderers, extracted textures, and camera/animation engines actually run.

### 2.1 Core Runtime Library: `test_25d_threejs\lib\` (44 files total across `test_25d_threejs`)
Contains the exact importable Three.js factories and JSON presets used by scenes:
- **Core Three.js:** `three.module.js`, `three.core.js`, `OrbitControls.js`, plus `jsm/` (`EffectComposer`, `UnrealBloomPass`, `EXRLoader`, `GLTFLoader`, etc.).
- **Environment Factories:** `sky_3_methods_threejs.js` (+ `sky_3_tutorials_presets.json`), `realistic_sun_shadow_rig.js` (+ `lighting_shadows_config.json`), `ghibli_anime_water_factory.js` (+ `ghibli_water_config.json`), `terrain_heightmap_factory.js`, `anime_grass_factory.js`, `grass_card_instanced_factory.js`, `anime_tree_factory.js`, `ghibli_tree_bush_factory.js`.
- **2D-to-3D & City Builders:** `projection_2d_to_3d_factory.js` (+ `projection_2d_to_3d_config.json`), `Illusion25DSceneBuilder.js`, `city_25d_builder.js`.
- **Character & Camera Engines:** `modular_face_expression_engine.js`, `facial_expressions_108_matrix.json`, `puppet_animation_engine.js`, `animations_master_spec.json`, `RicksProceduralCharacter.js`, `RicksSeamlessCharacterRig.js`, `Lucid25DIllusionRig_v1.js`, `CinematicGlideCamera.js`, `SpatialFramingGuardrails.js`.

### 2.2 Extracted Game-Ready Assets: `assets\` (10 subfolders, 115 files)
Ready-to-load PNG/JPG/OBJ/GLB assets (no `.blend` unpacking needed):
- `assets\surface_materials_textures\` — Mirror of the 12 `*_c.jpg` + `*_h.jpg` maps (`cobble`, `dirt`, `rock`, `roof`, `stone`, `wood`).
- `assets\procedural-anime-tree-skill\` — `Leave_alpha_2 copy.png` leaf cluster atlas + `SKILL.md` / `README.md`.
- `assets\extracted_tex\` — Pre-extracted 4K PNG/JPG maps from the `.blend.zip` packs (`flower_empodium_*`, `flower_gazania_*`, `crystalline_iceplant_*`, `rocky_terrain_02/03_*`, `tree_small_02_*`, etc.).
- `assets\ricks_character\` — Modular 2D/2.5D character sprite parts (`face_neutral/smile/blink/talk`, limb pieces, `rig_manifest.json`).
- `assets\lucid_gym_rig\` — Multi-part character rig with `parts\`, `depth_maps\`, `source_images\`, and `Lucid25DIllusionRig.js`.
- `assets\mother_chod\` — 4-pose character rig sheet + modular limbs/expressions (`Pose1_Neutral`–`Pose4_Reach`).
- `assets\refs\` — Reference stills (`w_ref_1.jpg`, `w_ref_2.jpg`).

### 2.3 Camera & Motion Intelligence Folders
- `shorts_camera_consciousness_skill\` (3 subfolders, 21 files) — `SKILL.md`, `failure_checklist.json`, `measured_13_shorts_profile.json`, `camera_curve_engine.js`, `validate_camera_timeline.py`, `engines\CinematicGlideCamera.js`, `engines\camera_glide_checks.py`, and `github_camera_agents\` (`01_reference_oracle_agent.md`, `05_physics_motion_director_agent.md`, `08_visual_qa_gatekeeper_agent.md`, `11_visual_logic_readability_agent.md`, `12_visual_fidelity_judge_agent.md`, `SPEC_CAMERA_AND_MOTION_GRAMMAR.md`, `SPEC_V2_GLSL_AND_DRONE_UPGRADE.md`).
- `camera_curves_continuous_skill_clean\` (19 subfolders, 225 files) — Complete `curvas.js` easing presets, continuous curve prototypes, and reference motion graphs.
- `camera_measurements_output\` (2 subfolders, 14 files) — Raw OpenCV frame-by-frame measurements from 13 viral shorts (`camera_measurements_master_summary.json` + 13 `*_frames.json` files).
- `onetake_skill\` (7 subfolders, 41 files) & `cinematic-skills\` (13 subfolders, 54 files) — One-take continuous shot orchestration rules and multi-agent cinematic skills.

### 2.4 Character, Animation & QA Folders
- `ricks_clip_character_animation_package\` (1 subfolder, 6 files) — `animations_master_spec.json`, `bad_code_checklist.md`, `puppet_animation_engine.js`, `puppet_animation_engine.py`, `puppet_ik_solver.hpp`.
- `ancient_king_25d_complete_package\` (2 subfolders, 49 files) — Complete 2.5D character & throne study package.
- `ricks-clips-checker\` (9 subfolders, 33 files) — Automated visual comparison/validation tools.
- `agents\` (17 `.md` files) & `scripts\` (3 `.py` files) — Role prompts and rig check scripts.

### 2.5 Active Scenes, Reference Datasets & Test Renders
- `crazy_60s_short\` (1 subfolder, 23 files) + `crazy_60s_short.html` — The 60s silent explainer project (`director_60s_timeline.js`, `ricks_puppet_cast_engine.js`, `world_25d_assets.js`, `render_60s_mp4.py`, `tex/`).
- `REF_MICRO_DATASET\` (13 subfolders, 328 files) — Extracted frame-by-frame visual reference crops from Ricks Clips shorts.
- `cartoon_short_10s\` (1,617 subfolders, 18,761 files) — Remotion/node_modules sandbox project.
- `test_camera_glide_42s\` (14 subfolders, 210 files) & `test_grave_bell_3d\` (9 subfolders, 97 files) — Earlier 3D glide and story test builds.
- **Top-level Interactive Viewers:** `puppet_studio_30fps_108faces.html` (authoritative 2.5D puppet studio), `coastal_town_25d_showcase.html`, `anime_sunny_street_3d_prototype.html`, `anime_tree_grove_8_archetypes.html`, `land_and_grass_3d_showcase.html`, `simon3d_tree_bush_hedge_showcase.html`, `two_buildings_interactive_3d_viewer.html`.
- **Top-level Reference Shorts (`.mp4`):** `The Ancient Jar That Warned an Empire_1080p.mp4`, `Why Sailors Carried Storm Oil_1080p.mp4`, `The Job Nobody Wants in Japan_1080p.mp4`, `The Window That Breaks Japan's Gambling Law_1080p.mp4`, `What the Grave Bell Really Meant_1080p.mp4`, `Your Brain's Secret Idea Zone_1080p.mp4`.

---

## How Gemini Should Use This Catalog

1. **Read this file first** to know every asset, texture pair (`*_c.jpg` + `*_h.jpg`), 4K extract, JS factory, camera profile, and enforcement gate already on disk.
2. **Never reinvent or rewrite** an existing factory from scratch—ask the user to share/use the exact file listed above (e.g., `puppet_lit_variable_outline_v2.js`, `continuous_spline_camera_v2.js`, `storm_vfx_and_cloth_v2.js`, `ghibli_anime_water_factory.js`).
3. **Follow the 5-Second Clip Rule & `enforce_gate.py`:** Build in 5-second seamless segments continuing from the previous segment's exact end state, and pass `enforce_gate.py` with `0 violations` before rendering.
