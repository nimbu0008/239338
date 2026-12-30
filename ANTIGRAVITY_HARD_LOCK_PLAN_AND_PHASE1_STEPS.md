# Antigravity Hard-Lock Plan & Phase 1 Steps

---

## 1. Disk Verification Results

1. **`FORENSIC_AUDIT_AND_CHECKLIST_PACK` & `forensic_audit_checklists_v2_complete.zip`:**
   - **Confirmed:** Both contain **only** error-prevention checklists, wrong-vs-right code audits, JSON ban rules, and validators (`00`–`06` checklists, `master_prevention_checklist_rules.json`, `pre_render_qa_validator.js`, `enforce_gate.py`, `locked_module_hashes.json`).
   - **Zero conflicting creative instructions** exist inside either pack.
2. **4K `.blend.zip` Packs vs. `assets\extracted_tex\`:**
   - **Already extracted (19 files in `assets\extracted_tex\`):** `crystalline_iceplant`, `flower_empodium`, `flower_gazania`, `rocky_terrain_02`, `rocky_terrain_03`, and `tree_small_02`.
   - **Not yet extracted (4 metal packs):** `metal_plate_4k.blend.zip`, `metal_plate_02_4k.blend.zip`, `rusty_metal_04_4k.blend.zip`, and `rusty_metal_05_4k.blend.zip` (plus the 3 `.exr` sky HDRIs in `RICKS CLIP MATTERIAL\`).

---

## 2. How We Turn Soft Rules Into a Non-Bypassable Hard-Lock System (Zero `.md` Files)

We will **never** rely on new `.md` files. Instead, we build **4 interlocking code layers** inside `C:\Users\Acer\Desktop\ricks-clips-system\`:

### Layer 1: `ricks_hard_lock\manifest_lock.json` (Immutable Asset & Hash Registry)
- Stores the **SHA-256 checksums** and exact paths of **every verified core JS factory, JSON config, extracted texture, and `puppet_studio_30fps_108faces.html` character module**.
- If any future session rewrites, summarizes, or edits a locked factory file instead of importing it, its SHA-256 hash mismatches and the build **fails immediately (`exit 1`)**.

### Layer 2: `ricks_hard_lock\scene_scaffold_template.html` (Pre-Wired Starter Template)
- A single clean starter scene that **already imports** every locked factory (`sky_3_methods_threejs.js`, `realistic_sun_shadow_rig.js`, `ghibli_anime_water_factory.js`, `terrain_heightmap_factory.js`, `anime_grass_factory.js`, `anime_tree_factory.js`, `ghibli_tree_bush_factory.js`, `projection_2d_to_3d_factory.js`, `modular_face_expression_engine.js`, `puppet_animation_engine.js`, `camera_curve_engine.js`, `continuous_spline_camera_v2.js`, `puppet_lit_variable_outline_v2.js`, `storm_vfx_and_cloth_v2.js`).
- Any new 5-second clip **must** be cloned from this template—never written from a blank HTML file.

### Layer 3: `ricks_hard_lock\ricks_gate.py` (Single-Command Compiler Gate)
Runs in **`~0.2 seconds`** before any Playwright render (`render_5s_clip.py` refuses to start unless `ricks_gate.py` returns `0`):
1. **Hash Lock Check:** Verifies every locked module in `test_25d_threejs\lib\`, `ricks_clip_character_animation_package\`, and `FORENSIC_AUDIT_AND_CHECKLIST_PACK\07_CORRECTED_REFERENCE_MODULES\` is byte-for-byte untouched.
2. **Required-Import Check:** Confirms the scene HTML/JS actually imports the locked modules for every pillar used in the scene.
3. **Banned-Pattern AST/Regex Scanner:** Blocks (`exit 1` with exact `FILE:LINE`) any shortcut:
   - `MeshBasicMaterial` on puppets, smoke, oil, sails, rain, or lamps
   - Uniform `ctx.lineWidth` on puppet contours (requires variable-width shadow-side outline)
   - `mouthB` without `mouthA` bounce interpolation
   - `showFenceProp` / `showPostProp` baked inside puppet Canvas2D
   - Camera-locked `lookAt` crab walk (`planeMesh.lookAt` without heading stride)
   - `BoxGeometry` rain, `ConeGeometry` light beams, flat `BoxGeometry` dragon heads, un-textured `SphereGeometry` hero props
   - Isolated per-shot `curveCache` splines, `isCut: true` inside same-location scenes, or `x = 140` teleported rooms
   - Unpaired surface textures (using `*_c.jpg` without its matching `*_h.jpg` `bumpMap`)
   - Grass taller than `0.30m`
4. **User-Permission Lock (`scene_choices.json`):** For pillars with **multiple styles** (Trees: Style 1 / Style 2 / HTML 2.5D Oak; Sky: Method 1 / 2 / 3), `ricks_gate.py` checks for an explicit `approved_by_user: true` entry in `scene_choices.json` before allowing render.

### Layer 4: `ricks_hard_lock\render_5s_clip.py` (Credit-Safe 5-Second Chunk Runner)
- Runs `ricks_gate.py` first (`0.2s`, 0 credits wasted on broken renders).
- Renders **only 150 frames (`5.0s @ 30fps`)** per run, continuing seamlessly from the previous chunk's saved `handoff_state.json` (`camera pos/tgt/fov` + `puppet states`).

---

## 3. Exact Integration Plan for All 14 Pillars

| # | Pillar | Exact System Action (Code-Only, Zero `.md`) |
| :--- | :--- | :--- |
| **1** | **Forensic Checklists** | Merge all banned patterns from `FORENSIC_AUDIT_AND_CHECKLIST_PACK` + `forensic_audit_checklists_v2_complete.zip` (`pre_render_qa_validator.js` + `master_prevention_checklist_rules.json`) into `ricks_gate.py` as hard `exit 1` rules. |
| **2** | **Trees & Bushes (3 Styles)** | Lock `anime_tree_factory.js`, `ghibli_tree_bush_factory.js`, and an extracted verbatim `oak_25d_html_module.js` from `2.5D Oak Tree Element Viewer.html` (stripping demo wrappers). Enforce `scene_choices.json` permission prompt asking you which of the 3 styles (or mix) to use before building. |
| **3** | **Terrain & Land** | Unpack & lock `terrain_heightmap_factory.js` + `TERRAIN_AND_LAND_SKILL_PACK.zip` config in `manifest_lock.json`; ban flat ground planes when terrain is required. |
| **4** | **Anime Grass** | Lock `anime_grass_factory.js` + `grass_card_instanced_factory.js` + ankle-height numeric clamp (`blade_height_max_m <= 0.30` enforced by `ricks_gate.py`). |
| **5** | **Sky, Clouds & Reflections** | Lock `sky_3_methods_threejs.js` + `sky_3_tutorials_presets.json`; require `scene_choices.json` user selection of Method 1, 2, or 3 before scene build. |
| **6** | **Lighting & Shadows** | Lock `realistic_sun_shadow_rig.js` + `lighting_shadows_config.json`; enforce `Key:Fill >= 3:1`, `PCFSoftShadowMap`, `PMREM`, and anti-milky fog density cap (`<= 0.0028`). |
| **7** | **Ghibli & Anime Water** | Lock `ghibli_anime_water_factory.js` + `ghibli_water_config.json`; ban flat transparent blue planes on ocean/tsunami/river surfaces. |
| **8** | **2D-to-3D Buildings, Interiors & Hero Props** | Combine old + new `projection_2d_to_3d_factory.js`, `projection_2d_to_3d_config.json`, `Illusion25DSceneBuilder.js`, and `city_25d_builder.js` into the template; ban primitive `BoxGeometry`/`SphereGeometry`/`LatheGeometry` hero props and flat `unlit: true` interiors without AO/bump/reflections. |
| **9** | **Modular 108 Faces** | Lock `modular_face_expression_engine.js` + `facial_expressions_108_matrix.json`; enforce `mouthA → mouthB` bounce lerp (`easeOutBounceBack`), 4f periodic blink, 4f eye-first lead, and `1.32x` mobile exaggeration. |
| **10** | **Character Animation & 2-Bone IK** | Extract latest canonical `puppet_animation_engine.js`, `animations_master_spec.json`, and `puppet_ik_solver` rules into `manifest_lock.json`; enforce heading-aligned stride (`computeHeadingStride`) and ban static `action: null` zombies. |
| **11** | **Camera Grammar & Continuous Curves** | Lock `curvas.js`, `camera_curve_engine.js`, `measured_13_shorts_profile.json`, `CinematicGlideCamera.js`, `SpatialFramingGuardrails.js`, and `continuous_spline_camera_v2.js`; enforce `>= 96%` moving ratio, single continuous spline per location, and hero screen-fill targets (`40%–72%`). |
| **12** | **12 Paired Surface Textures** | Register all 6 pairs (`cobble`, `dirt`, `rock`, `roof`, `stone`, `wood`) in `texture_registry.json`; `ricks_gate.py` fails if any `*_c.jpg` is loaded without its matching `*_h.jpg` `bumpMap`. |
| **13** | **4K `.blend.zip` & `.exr` HDRIs** | Extract the 4 missing metal `.blend.zip` texture maps into `assets\extracted_tex\`, register all 10 4K texture sets + 3 `.exr` HDRIs in `texture_registry.json`, and block un-textured fallback materials. |
| **14** | **Main Character HTML Viewer & Core Rigs** | Extract the **exact verbatim** puppet contours, 3-pass variable plum outline, shadow gradients, and cylindrical slide from `puppet_studio_30fps_108faces.html` (linked with `RicksProceduralCharacter.js`, `RicksSeamlessCharacterRig.js`, `Lucid25DIllusionRig_v1.js`) into one locked module `puppet_studio_verbatim_v2.js`—stripping all demo chairs/tables/orbs—and lock its SHA-256 hash. |

---

## 4. Exact Phase 1 Execution Steps (Waiting for `"Start Phase 1"`)

1. Extract the 4 missing metal `.blend.zip` texture maps (`metal_plate_4k`, `metal_plate_02_4k`, `rusty_metal_04_4k`, `rusty_metal_05_4k`) into `C:\Users\Acer\Desktop\ricks-clips-system\assets\extracted_tex\` and build `ricks_hard_lock\texture_registry.json` covering all 12 surface textures + 10 4K sets + 3 `.exr` HDRIs.
2. Extract verbatim character/oak modules from `puppet_studio_30fps_108faces.html` (`puppet_studio_verbatim_v2.js` with `mouthA → mouthB` bounce, `2–3f` hair/hat follow-through, `1.8%–2.6%` breathing, 3-pass variable plum outline, and `MeshLambertMaterial`) and `2.5D Oak Tree Element Viewer.html` (`oak_25d_html_module.js`), stripping demo chairs/tables/UI wrappers, and lock all SHA-256 checksums into `ricks_hard_lock\manifest_lock.json`.
3. Build `ricks_hard_lock\ricks_gate.py` (merging all 14 pillars + `FORENSIC_AUDIT_AND_CHECKLIST_PACK` + `forensic_audit_checklists_v2_complete.zip`), `ricks_hard_lock\scene_scaffold_template.html`, `ricks_hard_lock\scene_choices.json`, and `ricks_hard_lock\render_5s_clip.py`.
4. Run a live gate test proving `exit 0` on the clean scaffold and `exit 1` on any shortcut.
