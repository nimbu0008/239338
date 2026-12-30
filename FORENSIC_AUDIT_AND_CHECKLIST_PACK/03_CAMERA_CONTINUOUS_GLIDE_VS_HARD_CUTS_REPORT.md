# 03 — Continuous Camera Glide vs. Hard Cuts & Spline Breaks Forensic Report

**Covers Timestamps:** `0:01–0:02`, `0:06`, `0:13`, `0:16–0:18`, `0:26`, `0:51–0:54`  
**Measured Benchmark File:** [camera_measurements_master_summary.json](file:///C:/Users/Acer/Desktop/ricks-clips-system/camera_measurements_output/camera_measurements_master_summary.json#L1-L35)  
**Drop-In Fix:** [continuous_spline_camera_v2.js](./07_CORRECTED_REFERENCE_MODULES/continuous_spline_camera_v2.js)

---

## 1. Exact Code Lines That Caused Every Cut & Jerky Glide

Look directly at [director_60s_timeline.js](file:///C:/Users/Acer/Desktop/ricks-clips-system/crazy_60s_short/director_60s_timeline.js#L97-L238):

| Timestamp | Frames | Exact Shot Pair & Line | Why It Looked Like a Cut / Jerk |
| :--- | :--- | :--- | :--- |
| `0:01–0:02` | `f=66` | `B01` → `B02` (`lines 98–106`) | Separate `CatmullRomCurve3` objects cached in `curveCache.get(shot)`. `B01` ends with `pico_suave` decelerating while `B02` starts with `freia_e_deriva` accelerating + sudden `tgt` jump from `[-0.5, 1.35, 7.8]` → `[0.8, 1.30, 8.0]` (`1.3m` sideways target snap on a single frame!). |
| `0:06` | `f=216` | `B03` → `B04` (`line 111`) | **`isCut: true`** — hardcoded teleport from harbor (`z=17.8`) to Vault room (`x=140, z=6.3`). |
| `0:13` | `f=405` | `B05` → `B06` (`line 121`) | **`isCut: true`** — hardcoded teleport back from `x=140` to courtyard (`x=-1.6`). |
| `0:16–0:18` | `f=495..585` | `B07` (`lines 126–130`) | Distance jumps `21m` (`z=13 → 34`) + `y` rockets `2.25 → 13.5` while `fov` simultaneously widens `46° → 52°` using a fast front-loaded `freia_e_deriva` curve — looks unnatural and leaves the island empty & isolated. |
| `0:26` | `f=774` | `B09` → `B10` (`lines 142–146`) | Tangent velocity break + `tgt` swings `y=1.40 → 7.8` with `pico` curve (steep mid-shot whip followed by dead crawl). |
| `0:51–0:54` | `f=1566..1674` | `B16` → `B17` → `B18` (`lines 176–185`) | Three disconnected per-shot splines (`lut_glide` → `freia_e_deriva` → `estilingue`) create **two abrupt velocity kinks** at `f=1566` and `f=1674` even though `isCut: false`. |

### Exact Root Cause in `evaluateCameraAtFrame` (`director_60s_timeline.js`, lines 206–215)
```javascript
// WRONG: Every shot builds its OWN isolated curve!
// Tangents at shot[i] end (u=1) DO NOT match shot[i+1] start (u=0)!
let cached = curveCache.get(shot);
if (!cached) {
  cached = {
    posCurve: new THREE.CatmullRomCurve3(shot.pos.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35),
    tgtCurve: new THREE.CatmullRomCurve3(shot.tgt.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.35)
  };
  curveCache.set(shot, cached);
}
```
Even when `isCut` is `false`, switching between two separate `CatmullRomCurve3` objects with **different easing curves (`pico_suave` → `freia_e_deriva` → `pico`)** creates a **visible velocity cliff** on the exact boundary frame — our eyes perceive a sharp velocity cliff as a **mini hard cut**.

### Benchmark vs. Real Measured Ricks Clips Shorts
From [camera_measurements_master_summary.json](file:///C:/Users/Acer/Desktop/ricks-clips-system/camera_measurements_output/camera_measurements_master_summary.json#L6-L31) (13 shorts, `27,738` frames measured):
- **`camera_moving_ratio_pct_median`:** **`96.76%`** (camera is almost never dead still).
- **`shot_duration_s_median`:** **`2.0s`**.
- **`move_class_distribution`:** **`142 WHIP_TRANSIT`**, `39 PUSH_IN`, `30 TRUCK_LATERAL`, `7 MIXED_GLIDE`, `7 PULL_OUT`, only `6 STATIC_HOLD`.
- Our video had **7 hard cuts** (`isCut: true` on `B04`, `B06`, `B08`, `B11`, `B12`, `B13`, `B15`, `B16` = **8 hard cuts!**) vs. continuous location-connected glide paths.

### Why Were the Vault (`x=140`) and Courtyard Teleports Blocked From Gliding?
Because the Vault room was placed **`140 meters` away in empty void** instead of built inside the actual town building with a real doorway/archway! If the Vault sits **right behind the courtyard doorway** (or behind a seamless whip-pan dissolve), the camera can glide smoothly through the doorway into the Vault and back out — **zero hard cut needed**!

---

## 2. Continuous Camera Glide Fix (Must Use This Pattern)

Replace isolated per-shot curves with **ONE unified multi-waypoint `CatmullRomCurve3` per uninterrupted sequence** using [continuous_spline_camera_v2.js](./07_CORRECTED_REFERENCE_MODULES/continuous_spline_camera_v2.js):
- **Guaranteed C1 tangent continuity:** `posCurve` and `tgtCurve` span the entire sequence (`B01–B03`, `B16–B19`, etc.) with one smooth monotonic time-warp function (no sudden curve switches!).
- **Exact endpoint match:** When a genuine scene/time jump forces a cut, trigger an **intentional 3–5 frame whip-pan blur / flash wipe** (measured in `yCf1g4SsB3c` dissolve/whip events: `3–7 frames`) — never a raw frame jump inside the same courtyard!
- **Auto screen-fill check:** Helper `computeHeroDistance(heightM, targetFillRatio, fovDeg)` prevents characters from shrinking to `18%` or cropping half off-screen (`0:01`).

---

## 3. Camera Checklist (Zero-Cut Guarantee)

- [ ] **Single Continuous Spline Per Location:** Never split one continuous scene into separate `CatmullRomCurve3` objects with different easing curves.
- [ ] **No Same-Location Hard Cuts:** If Beat N and Beat N+1 occur in the same town/harbor/ship, **hard cuts are forbidden** — glide smoothly through a shared spline or a `3–7f` whip transit.
- [ ] **No `x = 140` Isolated Interior Rooms:** Place interiors physically behind town doorways/windows so cameras can fly seamlessly through them.
- [ ] **Match Moving Ratio:** Camera moving ratio across the finished short must be **`>= 96%`**. Every hold keeps a `0.15–0.35%/f` push-in.
- [ ] **Zero Target Snaps:** At every beat boundary, `|tgt(f) - tgt(f-1)| <= 0.12m` unless an intentional hard cut / whip dissolve is declared.
- [ ] **Framing Safe-Zone Check:** At `0:01` and every hero beat, featured prop + character bounding boxes fit completely inside `10%–90%` horizontal and `12%–88%` vertical frame margins.
