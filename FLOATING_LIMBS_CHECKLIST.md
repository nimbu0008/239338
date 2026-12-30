# CHECKLIST: Zero Floating Limbs & Detached Shoes (Anti-Gap Rule)

> **MANDATORY RULE FOR ALL AGENTS:** Never draw detached shoes, hands, or feet without a continuous 2-bone IK limb connecting them from *inside* the torso/robe hem or shoulder contour.

## 1. What Went Wrong (Root Cause)
In `emperador_5s_test.mp4` (first render), the `emperador` puppet's two yellow shoes hovered in mid-air ~70–80 px below the bottom of the robe hem with **zero connecting legs**.

**Why it happened:**
1. The `isRobe` branch skipped `solve2BoneIK2D` + `drawSoftPipeLimb` completely and only drew two bare `ctx.ellipse(...)` shoes at `footY - 12`.
2. `legH = totalPx * 0.14` left an empty vertical gap between the robe hem (`torsoCY + torsoH * 0.50 = footY - legH`) and the shoes (`footY - 12`).
3. Nothing verified that the shoe `(ankleX, ankleY)` shared an exact anchor with a leg segment starting *inside* the torso/robe contour.

---

## 2. Wrong Code vs. Corrected Code

### ❌ WRONG (Causes Floating Shoes)
```js
if (isRobe) {
  ctx.fillStyle = pal.shoe; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
  for (const [side, ft] of [[-1, stride.rearFoot], [1, stride.frontFoot]]) {
    ctx.beginPath();
    ctx.ellipse(
      cx + side * torsoW * 0.36 + ft.dx * torsoW + weightShift * 0.4,
      footY - 12 + ft.dy * totalPx,
      torsoW * 0.16, torsoW * 0.09, side * -0.15, 0, Math.PI * 2
    );
    ctx.fill(); ctx.stroke();
  }
}
```

### ✅ CORRECT (Continuous Connected 2-Bone IK Limbs)
```js
const weightShift = Math.sin(time * ((Math.PI * 2) / 3.0)) * totalPx * 0.006;
for (const [side, ft, darken] of [[-1, stride.rearFoot, true], [1, stride.frontFoot, false]]) {
  const hipX = cx + side * torsoW * 0.24;
  // Tucked INSIDE the torso/robe hem so zero gap is possible during any sway/stride
  const hipY = torsoCY + torsoH * (isRobe ? 0.38 : 0.42);
  const ankleX = cx + side * torsoW * (isRobe ? 0.34 : 0.30) + ft.dx * torsoW + weightShift * (isRobe ? 0.4 : 0.3);
  const ankleY = footY - (isRobe ? 12 : pipeR) + ft.dy * totalPx;
  const span = Math.max(totalPx * (isRobe ? 0.08 : 0.20), Math.hypot(ankleX - hipX, ankleY - hipY) * 0.535);
  const ikLeg = solve2BoneIK2D(hipX, hipY, ankleX, ankleY, span, span, side * 0.24);
  drawSoftPipeLimb(ctx, ikLeg, pipeR, 0.45, 0.36, isRobe ? 'none' : 'foot', side, 0.16, darken ? '#150d1a' : INK);
  if (isRobe) {
    // Shoe drawn AT the exact ankle anchor of the IK leg
    ctx.fillStyle = pal.shoe; ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.ellipse(ankleX, ankleY, torsoW * 0.16, torsoW * 0.09, side * -0.15, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
}
```

---

## 3. Mandatory Pre-Render Limb Checklist (Must Pass 100%)
- [ ] **No detached shoes/feet:** Every shoe/foot ellipse is drawn at the *exact* `(ankleX, ankleY)` endpoint of a `solve2BoneIK2D` leg.
- [ ] **Hip tucked inside contour:** `hipY` starts inside the torso or robe hem (`torsoCY + torsoH * 0.38` for robes, `0.42` for pants) — never at or below the bottom edge.
- [ ] **Shoulder tucked inside contour:** `shX, shY` start inside the torso contour (`torsoCY - torsoH * 0.38`, `cx + side * torsoW * 0.32`).
- [ ] **Draw order:** Legs & shoes draw *before* the torso/robe so the hem overlaps the top of the leg cleanly with zero seam.
- [ ] **Robe/dress characters included:** Never write a `if (isRobe)` branch that skips leg rendering.
- [ ] **Grounded shadow check:** The contact shadow sits directly underneath `footY` where the shoes meet the ground plane.
- [ ] **Robe-only tucked shoes rule:** Only long-cloth / robe characters (`isRobe === true`, e.g., `emperador`) tuck shoes directly under the robe hem (`hemY + 4`, `legH = 0.045 * totalPx`) with no black leg stems. Non-robe characters (`strawHat`, orange mustache guy, etc.) MUST keep their full `2-bone IK` pipe legs (`legH = 0.40 * totalPx`).

---

## 4. Relaxed Arms Checklist (Anti-Wide-Flexing Rule)
- [ ] **`PIPE_ARM_FLEX = 0.52`** (do **not** use `1.0`). **`PIPE_LEG_FLEX = 0.45`**.
- [ ] **`flexScale = 0.42`** inside `drawSoftPipeLimb` for arms.
- [ ] **IK pole `bendSign = -side * 0.55`** (do **not** use full `-side` or `-side * 0.62`).
- [ ] **`armSegLen = torsoH * 0.31`**, **`handX = cx + side * (torsoW * 0.58) + idleSway`**, and **`handY = shY + torsoH * 0.47 - lift * 1.15`** so arms hang naturally close to the torso with zero awkward outward flare.

---

## 5. Balloon Head Bounce — Calibrated Damped Harmonic Spring Checklist
Matches `The Ancient Jar That Warned an Empire_1080p.mp4` (`30.0 FPS`, `18 frames / 0.60s` settle; frames `173–177` rest face measured at `404×309 px`, `h/w = 0.765`, squashing wide first on grin/angry before rebounding taller and tilting softly).
- [ ] **Use a real underdamped harmonic spring (`ζ = 0.46`, `ωₙ = 21.0 rad/s`, `18 frames`), NOT `easeOutBounceBack` or `Math.sin(t * 2.2)`:**
  - `springMix = 1 - exp(-ζ·ωₙ·t) * (cos(ωd·t) + (ζ/√(1-ζ²)) * sin(ωd·t))` drives **eyebrows, eyes, AND mouth** together.
  - `pulse = exp(-ζ·ωₙ·t) * sin(ωd·t) * 0.22 * dir` (`dir = -1` squash-wide-first for grin/angry; `dir = +1` stretch-tall-first for surprise) drives **volume-preserving `headScaleY = 1 + pulse`, `headScaleX = 1 / √headScaleY`, `headBounceY = -pulse * headR * 0.45`, and `headTilt += pulse * 0.55`**.
- [ ] **Expression-change ONLY (never continuous):** Initialize `transFrame = 18` so idle/start frames have zero bounce, and trigger the spring **strictly** while `state.transFrame < 18` after `setExpression()` fires.
- [ ] **Transform crown + beard + face together:** Apply `(cx, headCY + headBounceY)`, `(headScaleX, headScaleY)`, and `headTilt` **before** drawing the head, beard, face, outline, and crown.
