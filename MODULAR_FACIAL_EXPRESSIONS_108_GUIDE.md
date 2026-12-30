# Modular Facial Expressions & 108 Mix-and-Match Rulebook (`bcSQOIU7Jrk`)

**Source Video:** `https://youtu.be/bcSQOIU7Jrk` (`04:58–06:09`)  
**Target Engine:** 100% browser-based **Three.js + Dynamic Canvas2D Head Texture** (`±0.24` slide clamp, `±96°` back cutoff, `#241726` dark plum ink, **NO white eye shine**, **NO cheek blush**).

---

## 1. The 6 Core Rules
1. **Separate Facial Pieces (`eyebrows`, `eyes`, `mouth`):** Mix & match independently inside the clipped `0.93` wide-bean head mask (`Z-gap = 0.000`).
2. **Extra Detail & Priority on Eyebrows:** Thick dark-plum strokes (`12–15px` on `512×512`) with per-side tilt, arch, and Y-offset — primary emotion carrier.
3. **Natural Periodic Blinking:** Every `3.0–4.0s`, snappy `4 frames @ 30fps` (`eyeScaleY: 1.0 → 0.08 → 1.0`).
4. **Eyes Move First, Head Follows:** Eyes shift `~4 frames` (`0.13s`) before `headTurnX` follows (`evaluateEyesFirstHeadFollow`).
5. **Mobile 9:16 Exaggeration:** `1.32×` multiplier on brow tilt, lift, eye height, and mouth width/height so expressions read on 6-inch phone screens.
6. **Smooth Elastic Bounce Transitions:** `easeOutBounceBack` (`1.18` overshoot over `6–10 frames`) — never hard-pop between emotions.

---

## 2. Included Files
- `lib/modular_face_expression_engine.js` — Drop-in Canvas2D/Three.js renderer (`renderModularFace`, `evaluatePeriodicBlink`, `evaluateEyesFirstHeadFollow`, `easeOutBounceBack`).
- `lib/facial_expressions_108_matrix.json` — Complete 6 base sets + **108 mix-and-match expressions** (`EXP_001`–`EXP_108`).
- `MODULAR_FACIAL_EXPRESSIONS_108_GUIDE.md` — This rulebook & error checklist.
