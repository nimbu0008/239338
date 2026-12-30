# 02 — Walking (Crab Walk Fix), Breathing, Scene Reactivity & 108 Modular Facial Expressions

**Covers Timestamps:** `0:04`, `0:05`, `0:08`, `0:14–0:15`, `0:19–0:21`, `0:26`, `0:42`  
**Related Files:** [00_MASTER_INDEX_AND_MANIFEST.md](./00_MASTER_INDEX_AND_MANIFEST.md) · [01_CHARACTER_FIDELITY_OUTLINE_SHADOW_AND_HTML_RULE.md](./01_CHARACTER_FIDELITY_OUTLINE_SHADOW_AND_HTML_RULE.md) · [MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md](file:///C:/Users/Acer/Desktop/RICKS%20CLIP%20MATTERIAL/MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md)

---

## 1. Exact Forensic Answers

### A. Do `MODULAR_FACIAL_EXPRESSIONS_108_SKILL_PACK.zip` and `MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md` contain the smooth bounce curve rules?
**YES — 100%.** Verified directly in [MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md](file:///C:/Users/Acer/Desktop/RICKS%20CLIP%20MATTERIAL/MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md#L1-L21):
1. Separate facial parts (`eyebrows`, `eyes`, `mouth`) inside clipped `0.93` bean-head mask.
2. Priority thick dark-plum eyebrows (`12–15px` on `512×512`).
3. Natural staggered periodic blinking every `3.0–4.0s`, snappy `4 frames @ 30fps` (`eyeScaleY: 1.0 → 0.08 → 1.0`).
4. **Eyes Move First, Head Follows:** `~4 frames` (`0.13s`) lead before `headTurnX` follows (`evaluateEyesFirstHeadFollow`).
5. **Mobile 9:16 Exaggeration:** `1.32×` multiplier on brow tilt, lift, eye height, and mouth dimensions.
6. **Smooth Elastic Bounce Transitions:** `easeOutBounceBack` (`1.18` overshoot over `6–10 frames`) — **never hard-pop between emotions**.

### B. Why did our expressions STILL pop/freeze instead of bouncing smoothly? (`0:04`, `0:19–0:21`, `0:26`)
Look at the **exact bug** inside [ricks_puppet_cast_engine.js](file:///C:/Users/Acer/Desktop/ricks-clips-system/crazy_60s_short/ricks_puppet_cast_engine.js#L735-L775):
- `browA → browB` and `eyeA → eyeB` interpolated with `fLerp`, **HOWEVER**:
  ```javascript
  // WRONG: mouthA was NEVER stored or interpolated! Only mouthB is read!
  const mouthB = FACE_PARTS.mouths[actorState.toExpr.mouth];
  // Result: mouths HARD-POPPED between neutral/frown/smile/oh instantly!
  ```
- In `B04` (`0:04`–`0:07`), `fatMayor` stayed on `expr: 'happy'` with `gazeTriggerFrame: 248` (`f=216..260` = **44 straight frames / 1.5s frozen expression!**) and `action: null` (ZERO arm gestures, only tiny `0.006` breathing!).
- In `B08` (`0:19–0:21`, `f=585..690`), `rookie`, `emperador`, and `hatFarmer` all had **no `action`** (`null`) and only one static expression until the smash at `f=728`. At `25%` screen fill, a `0.006 * 512 = 3px` breathing wave is **invisible to the human eye** on a 1080p video!
- In `B13–B14` (`0:42`), `strawHat` and `fatChef` were far away with tiny repetitive hand bob instead of interacting physically with the `"STORM OIL"` tin, tilted spout, and rolling ship deck.

### C. Why did characters walk like a **CRAB** (`0:05`, `0:08`, `0:14–0:15`, `0:26`)?
Look at BOTH causes inside `ricks_puppet_cast_engine.js`:
1. **Camera-locked chest facing (`line 613`):**
   ```javascript
   // WRONG: Always faces camera straight-on even when running sideways along X!
   planeMesh.lookAt(camera.position.x, group.position.y + heightM * 0.5, camera.position.z);
   ```
2. **Flat lateral sine-step legs (`lines 320–328`):**
   ```javascript
   // WRONG: Feet swing left-right (+dx/-dx) while torso stays 90% front-facing!
   pose.footL = { dx: -torsoW * 0.28 + step * torsoW * 0.42 * amp, dy: Math.max(0, -step) * -unit * 0.055 };
   pose.footR = { dx:  torsoW * 0.28 - step * torsoW * 0.42 * amp, dy: Math.max(0, step)  * -unit * 0.055 };
   ```
   When a front-facing character moves sideways across the screen while legs scissor horizontally side-to-side like a crab, the brain immediately reads **"crab walk"**.

   **The Real Fix (in [puppet_lit_variable_outline_v2.js](./07_CORRECTED_REFERENCE_MODULES/puppet_lit_variable_outline_v2.js)):**
   - Compute `travelDir = normalize(pos[f] - pos[f - 1])` projected onto camera-right (`sideDot`).
   - Drive **profile-shifted bodyTurn** (`±0.42–0.52 rad` toward travel direction!) + **cylindrical cloth slide** so the torso actually turns 3/4 into the walk direction.
   - Replace symmetric side-to-side scissoring with **depth-staggered planted stride** (rear leg darker/slightly shorter/behind torso, front foot planted firmly on ground contact with `0.0` slip while swinging foot lifts clearly `~10%` of leg height).
   - Amplify breathing visibly (`1.8%–2.6%` chest scale + shoulder rise, NOT invisible `0.6%`!).

### D. Why did a character appear to move with a chair / fence / post (`0:04`, `0:05`)?
- Look at `ricks_puppet_cast_engine.js` lines 639–652:
  ```javascript
  // WRONG: Drawing world furniture directly inside the puppet's moving 2D canvas!
  if (showFenceProp) {
    ctx.fillRect(cx - torsoW*0.95, railY, torsoW*1.9, unit*0.032);
    ...
  }
  if (showPostProp) {
    ctx.fillRect(cx + torsoW * 0.95, footY - unit * 0.28, unit * 0.055, unit * 0.28);
  }
  ```
- Whenever the puppet translated or bobbed, **the fence/post slid and bounced WITH the puppet**! Every chair, table, fence, and post MUST be a **static/physics-driven 3D world mesh** — NEVER painted inside the puppet's `Canvas2D` texture.

---

## 2. Animation & Modular Face Checklist (Must Pass Every Shot)

- [ ] **No Invisible Idle:** Breathing amplitude is `1.8%–2.6%` vertical torso squash/stretch + shoulder lift, clearly readable on phone screens. Never `0.006`.
- [ ] **Continuous Reactive Acting:** No character stands in `action: null` with one frozen expression for more than `18–24 frames` (`0.6–0.8s`). Every character reacts with gestures, eye-leads, blinks, and expression shifts to nearby events.
- [ ] **Full `fromExpr → toExpr` Bounce Morph:** Eyebrows, eyes, AND mouth ALL interpolate through `easeOutBounceBack(u, 1.18)` over `6–10 frames` with `1.32×` mobile exaggeration.
- [ ] **True Travel-Direction Stride (No Crab Walk):** Moving puppets rotate `bodyTurn` + slide cloth/features toward `dot(travelDir, camRight)`, with planted ground-locked stance foot and lifted passing foot (far leg shaded slightly darker).
- [ ] **Zero Baked Props in Puppet Canvas:** Furniture, fences, chairs, tables, and posts are independent 3D scene objects, never painted inside puppet `Canvas2D`.
- [ ] **Animation Source Rule:** Use `ricks_clip_character_animation_package` for action curves — NEVER copy demo looping animations or demo stage props from `puppet_studio_30fps_108faces.html`.
