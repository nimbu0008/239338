# MASTER CHARACTER & ANIMATION ANTI-REGRESSION CHECKLIST

> **MANDATORY FOR ALL AI AGENTS:** Read this entire checklist **before** writing, editing, or rendering any character, limb, expression, or video clip in this repository. Every rule below came from a real verified bug discovered during production.

---

## Quick Rule Summary (Do / Never Do)
| Area | ✅ ALWAYS DO | ❌ NEVER DO |
| :--- | :--- | :--- |
| **Long-robe legs (`isRobe`)** | Tuck shoes directly under `hemY + 4` (`legH = 0.045 * totalPx`) with zero black stems. | Skip legs at `footY - 12` leaving a floating gap below the hem. |
| **Non-robe legs (`strawHat`, etc.)** | Draw continuous `2-bone IK` pipe legs (`legH = 0.40 * totalPx`) starting inside torso (`torsoCY + torsoH * 0.42`). | Apply the `isRobe` tucked-shoe shortcut to non-robe characters. |
| **Arms** | Use relaxed snug settings (`PIPE_ARM_FLEX = 0.52`, `flexScale = 0.42`, `bendSign = -side * 0.55`, `armSegLen = torsoH * 0.31`). | Use wide flexing arms (`PIPE_ARM_FLEX = 1.0`, `handX = 0.94 * torsoW`, `bendSign = -side`). |
| **Expression bounce** | Use the **calibrated damped harmonic spring** (`ζ = 0.46`, `ωₙ = 21.0 rad/s`, `18 frames / 0.60s`) on the **entire head + face + beard + crown**. | Use `easeOutBounceBack` on inner face numbers only, or `Math.sin(t * 2.2)` (abrupt pop). |
| **Bounce trigger** | Initialize `transFrame = 18` and fire the spring **ONLY** during `state.transFrame < 18` after `setExpression()`. | Add continuous `laughBob` or frame-by-frame head scaling on idle/held expressions. |
| **Render timeout** | Keep Playwright `wait_for_function` timeout at `120000 ms` (for 73.9 MB 4K EXR load). | Use `60000 ms` (flakes on SwiftShader during EXR load). |
| **Hard-lock gate** | Run `ricks_gate.py --write-lock` after approved edits, then `ricks_gate.py` (`0` violations) before rendering. | Rewrite character modules from memory or bypass `ricks_gate.py`. |

---

## 1. Floating Shoes & Detached Limbs (`isRobe` vs. Non-Robe)

**Why it happened:**
In the first `emperador_5s_test.mp4` render, `isRobe` skipped `solve2BoneIK2D` + `drawSoftPipeLimb` completely while keeping `legH = totalPx * 0.14` (~81 px). Drawing bare shoe ellipses at `footY - 12` left a ~70–80 px empty gap underneath the robe hem so the yellow shoes hovered in mid-air.

### ❌ WRONG Code (Floating Shoes)
```js
const legH = isRobe ? totalPx * 0.14 : totalPx * 0.40;
if (isRobe) {
  ctx.fillStyle = pal.shoe; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
  for (const [side, ft] of [[-1, stride.rearFoot], [1, stride.frontFoot]]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + side * torsoW * 0.36 + ft.dx * torsoW + weightShift * 0.4,
      footY - 12 + ft.dy * totalPx, // Detached from hemY!
      torsoW * 0.16, torsoW * 0.09, side * -0.15, 0, Math.PI * 2
    );
    ctx.fill(); ctx.stroke();
  }
}
```

### ✅ CORRECT Code (Locked: Robe-Only Tucked Shoes + Non-Robe 2-Bone IK Legs)
```js
const isRobe = pal.style === 'robe';
const legH = isRobe ? totalPx * 0.045 : totalPx * 0.40;
const torsoH = isRobe ? totalPx * 0.59 : totalPx * 0.33;
const torsoCY = footY - legH - torsoH * 0.50;

if (isRobe) {
  // ONLY for long-cloth/robe characters (e.g. emperador): no black legs, shoes tucked under hem!
  const hemY = torsoCY + torsoH * 0.50;
  ctx.fillStyle = pal.shoe; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
  for (const [side, ft] of [[-1, stride.rearFoot], [1, stride.frontFoot]]) {
    const shoeX = cx + side * torsoW * 0.34 + ft.dx * torsoW + weightShift * 0.4;
    const shoeY = hemY + 4 + ft.dy * totalPx; // top tucked inside hem, bottom grounded at footY
    ctx.beginPath();
    ctx.ellipse(shoeX, shoeY, torsoW * 0.16, torsoW * 0.09, side * -0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
} else {
  // Non-robe characters (strawHat, orange mustache guy, etc.) MUST keep full 2-bone IK pipe legs!
  for (const [side, ft, darken] of [[-1, stride.rearFoot, true], [1, stride.frontFoot, false]]) {
    const hipX = cx + side * torsoW * 0.24;
    const hipY = torsoCY + torsoH * 0.42; // tucked INSIDE torso contour
    const ankleX = cx + side * torsoW * 0.30 + ft.dx * torsoW + weightShift * 0.3;
    const ankleY = footY - pipeR + ft.dy * totalPx;
    const span = Math.max(totalPx * 0.20, Math.hypot(ankleX - hipX, ankleY - hipY) * 0.535);
    const ikLeg = solve2BoneIK2D(hipX, hipY, ankleX, ankleY, span, span, side * 0.24);
    drawSoftPipeLimb(ctx, ikLeg, pipeR, PIPE_LEG_FLEX, 0.36, 'foot', side, 0.16, darken ? '#150d1a' : INK);
  }
}
```
- [ ] Shoes/legs draw **before** the torso/robe so the hem overlaps the top rim cleanly.
- [ ] Contact shadow sits directly under `footY`.

---

## 2. Wide Flexing Arms (Anti-Outward-Flare Rule)

**Why it happened:**
Four aggressive values pushed the elbows outward and created an awkward wide flexing pose instead of hanging snugly close to the body like `2.5D Puppet Studio (index.html)`:
1. `PIPE_ARM_FLEX` too high (`0.54`–`1.0` instead of `0.52`).
2. `bendSign` too strong (`-side` or `-side * 0.62` instead of `-side * 0.55`).
3. `flexScale` too high (`0.45`–`0.65` instead of `0.42`).
4. `handX` too wide (`cx + torsoW * 0.94`) and `handY` pulled too high (`torsoCY - torsoH * 0.16`).

### ❌ WRONG Code (Wide Flexing Arms)
```js
const armTargets = [
  [-1, cx - torsoW * 0.68, torsoCY + torsoH * 0.06 + armPhase * 8],
  [ 1, cx + torsoW * 0.94, torsoCY - torsoH * 0.16 - Math.sin(time * 3.4) * 14]
];
const ikArm = solve2BoneIK2D(shX, shY, handX, handY, torsoH * 0.36, torsoH * 0.36, -side * 0.62);
drawSoftPipeLimb(ctx, ikArm, pipeR, 0.54, 0.45, 'hand', side, 0, INK);
```

### ✅ CORRECT Code (Relaxed Arms Snug to Torso)
```js
const PIPE_ARM_FLEX = 0.52;
const PIPE_LEG_FLEX = 0.45;
const armSegLen = torsoH * 0.31;
const gesture = (Math.sin(time * 2.4) * 0.5 + 0.5);
for (const side of [-1, 1]) {
  const shX = cx + side * torsoW * 0.32;
  const shY = torsoCY - torsoH * 0.38;
  const idleSway = Math.sin(time * 2.1 + side) * totalPx * 0.005;
  const lift = side === 1 ? gesture * totalPx * 0.095 : gesture * totalPx * 0.022;
  const handX = cx + side * (torsoW * 0.58) + idleSway;
  const handY = shY + torsoH * 0.47 - lift * 1.15;
  const ikArm = solve2BoneIK2D(shX, shY, handX, handY, armSegLen, armSegLen, -side * 0.55);
  drawSoftPipeLimb(ctx, ikArm, pipeR, PIPE_ARM_FLEX, 0.42, 'hand', side, 0, INK);
}
```
- [ ] `PIPE_ARM_FLEX = 0.52`, `PIPE_LEG_FLEX = 0.45`, `flexScale = 0.42`, `bendSign = -side * 0.55`.
- [ ] `armSegLen = torsoH * 0.31`, `handX = cx + side * (torsoW * 0.58) + idleSway`, `handY = shY + torsoH * 0.47 - lift * 1.15`.

---

## 3. Stiff Expression Changes (Calibrated Damped Harmonic Spring)

**Why it happened (3 layered bugs):**
1. **`easeOutBounceBack` was only applied to inner face dimensions** (eyebrows/eyes) while the **head contour, beard, and crown stayed completely rigid**.
2. **Abrupt non-spring wave:** `Math.sin(tTrans * Math.PI * 2.2) * Math.pow(1 - tTrans, 1.35)` started with instant high velocity at `t = 0` over only `10 frames` (`0.33s`), making the bounce feel straight and sudden rather than a soft balloon.
3. **Continuous idle/laugh bobbing bug:** An intermediate patch added `laughBob = Math.sin(time * 18.0)` on every held frame, making the head bounce **all the time** instead of **strictly when the expression changes**.

**Reference Measurement (`The Ancient Jar That Warned an Empire_1080p.mp4`, `30.0 FPS`):**
- Rest head contour measured on frames `173–177`: `404×309 px` (`h/w = 0.765`).
- At `00:05.833 → 00:06.000 → 00:06.167`, the head **squashes wide first** on grin/angry, then **rebounds taller & tilts softly** over `~18 frames` (`0.60s`) before settling cleanly to rest. (Camera zoom-out begins at frame `177`, so pixel bbox after `177` mixes camera scale with head squash.)

### ❌ WRONG Code (Rigid Head OR Abrupt Sine OR Continuous Bob)
```js
// BAD 1: rigid head, only inner face interpolated with easeOutBounceBack
const b = easeOutBounceBack(Math.min(1, state.transFrame / 8), 1.18);

// BAD 2: abrupt high-velocity sine wave + continuous laugh bobbing
const balloonWave = Math.sin(tTrans * Math.PI * 2.2) * Math.pow(1 - tTrans, 1.35) * 0.14;
const headScaleY = 1.0 + balloonWave + (isLaughing ? Math.sin(time * 18) * 0.045 : 0);
```

### ✅ CORRECT Code (True Underdamped Harmonic Spring, Expression-Change ONLY)
```js
// Init at rest (ZERO bounce on frame 0):
// transFrame: 18
// In update():
if (state.transFrame < 18) state.transFrame += 1;

let headScaleY = 1.0, headBounceY = 0, headTilt = headTurn * 0.035;
let springMix = 1.0;
if (state.transFrame < 18) {
  const tSec = state.transFrame / 30.0;
  const zeta = 0.46;   // underdamped soft balloon damping ratio
  const omegaN = 21.0; // natural angular frequency (rad/s) -> ~0.34s period, ~0.58s settle
  const s = Math.sqrt(1 - zeta * zeta);
  const omegaD = omegaN * s;
  const env = Math.exp(-zeta * omegaN * tSec);
  // Step response drives eyebrows, eyes, and mouth smoothly
  springMix = 1.0 - env * (Math.cos(omegaD * tSec) + (zeta / s) * Math.sin(omegaD * tSec));
  // Smooth impulse derivative: starts at 0, squashes wide first for grin/angry (-1), expands tall for surprise (+1)
  const isExpand = state.toExpr.eye === 'wide' || state.toExpr.mouth === 'oh';
  const dir = isExpand ? 1.0 : -1.0;
  const pulse = env * Math.sin(omegaD * tSec) * 0.22 * dir;
  headScaleY = 1.0 + pulse;
  headBounceY = -pulse * headR * 0.45;
  headTilt += pulse * 0.55;
}
const headScaleX = 1.0 / Math.sqrt(Math.max(0.75, headScaleY)); // volume-preserving

// Single parent transform wraps head + shading + beard + face + outline + crown!
ctx.save();
ctx.translate(cx, headCY + headBounceY);
ctx.scale(headScaleX, headScaleY);
ctx.rotate(headTilt);
// ... draw head, beard, eyes, brows, mouth (using fLerp with b = springMix), outline, crown ...
ctx.restore();
```
- [ ] `state.transFrame` initializes to `18` and counts up to `18` — zero bounce while holding an expression.
- [ ] **No continuous `laughBob` or frame-by-frame head scaling.**
- [ ] Single parent transform applies `translate` + volume-preserving `scale` + `rotate` to **head, beard, eyes, brows, mouth, outline, AND crown** together.

---

## 4. Playwright 4K EXR Render Timeout

**Why it happened:**
`kloppenheim_06_puresky_4k.exr` (`73.9 MB`) occasionally takes just over `60s` to decode and PMREM-filter under headless SwiftShader, causing `Timeout 60000ms exceeded` before frame `0` even starts.

### ❌ WRONG Code
```python
page.wait_for_function("() => window.__READY__ === true && typeof window.__seek === 'function'", timeout=60000)
```

### ✅ CORRECT Code
```python
page.wait_for_function("() => window.__READY__ === true && typeof window.__seek === 'function'", timeout=120000)
```

---

## 5. Mandatory Pre-Render Verification Gate
- [ ] Run `python ricks_hard_lock/ricks_gate.py --write-lock` after any approved edit to a locked core module.
- [ ] Run `python ricks_hard_lock/ricks_gate.py ricks_hard_lock/scene_scaffold_template.html` and confirm `RESULT: PASS (0 violations — all 14 pillars verified)`.
- [ ] Render **5-second clips (`150` frames @ `30fps`)** via `render_5s_clip.py` and visually inspect before moving to the next clip.

---

## 6. Verbatim Character Library Rule (`puppet_studio_v4`)
- [ ] **NEVER summarize or regenerate characters from scratch:** Whenever using any character from `puppet_studio_v4` (`Swordsman`, `Chef`, `Emperador`, `F01–F20`, `M01–M20`), extract their exact `PUPPETS` palette, `HEAD_PROFILES`, `TORSO_PILL`/`TORSO_ROBE`, `drawHairBackForChar` + `drawHairFrontForChar` hair logic, and `textures/women|men/*.png` wrap **verbatim** from `RICKS CLIP MATTERIAL/puppet_studio_v4_library/puppet_studio_v4.html` (or `puppet_studio_v4/index.html`).

---

## 7. Supporting / Neighbor / City Buildings Library (`Building and House Library`)
- [ ] **NEVER build basic flat boxes for supporting/background/neighbor houses:** Import `createArchitecturalTrio(THREE)` from `Building and House Library/architectural_trio_3d.js` (`buildParisianTownhouses`, `buildCraftsmanHouse`, `buildCobaltBlueHome`) for high-detail recessed 3D lit-room buildings.
- [ ] **Vary colors on multiple instances:** Pass different `wallTint` / `sidingTint` / `roofTint` / `awningTint` / `trimColor` options per building so neighbor/city rows never look like identical clones.

---

## 8. Shot Asset Discipline & Scene Framing Rules
- [ ] **RULE — INVENTORY ≠ REQUIREMENT:** Having 1,000 assets in a folder **never** means spawning 1,000 assets. Every prop, building, tree, or character placed in a scene **MUST** be explicitly listed in that shot's `required_assets` array in `plan.md`. Anything not listed is forbidden to spawn.
- [ ] **Zero camera occlusion:** Keep bridge truss posts / trees / props clear of the camera-to-hero sightline across all frames.
- [ ] **No water sun-glare blowout:** Angle water `sunDirection` away from direct camera reflection (`[-0.65, 0.72, 0.25]`) and keep `sparkle_strength <= 0.50` so water stays rich turquoise-cobalt.
- [ ] **Airy sky clouds:** Keep `cloud_density` around `0.40–0.45` for daytime scenes (never `0.72+` overcrowded white sky).
- [ ] **Crisp sparks, not polygon balls:** Use elongated velocity-aligned spark streaks (`CylinderGeometry`) instead of giant yellow spheres.
