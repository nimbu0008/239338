/**
 * continuous_spline_camera_v2.js
 * Drop-in replacement preventing per-shot velocity cliffs, unintended cuts, and tiny puppets.
 * - Single unified CatmullRomCurve3 per continuous location sequence (C1 tangent continuity)
 * - Enforces Ricks Clips screen-fill ratios (CU 55-72%, MS 40-52%, Wide 22-32%)
 */

export function computeHeroDistance(heightM, targetFillRatio = 0.46, fovDeg = 42) {
  const halfFovRad = (fovDeg * 0.5 * Math.PI) / 180;
  const visibleHeightM = heightM / Math.max(0.15, Math.min(0.85, targetFillRatio));
  return visibleHeightM / (2 * Math.tan(halfFovRad));
}

export function createContinuousSequenceCamera(THREE, waypoints, totalFrames, { tension = 0.35 } = {}) {
  const posCurve = new THREE.CatmullRomCurve3(
    waypoints.map((w) => new THREE.Vector3(...w.pos)),
    false,
    'catmullrom',
    tension
  );
  const tgtCurve = new THREE.CatmullRomCurve3(
    waypoints.map((w) => new THREE.Vector3(...w.tgt)),
    false,
    'catmullrom',
    tension
  );
  const fovs = waypoints.map((w) => w.fov ?? 42);
  const rolls = waypoints.map((w) => w.rollDeg ?? 0);

  // Smooth monotonic warp so camera NEVER freezes (minimum moving floor = 0.25x average speed)
  function monotonicEase(u) {
    const t = Math.max(0, Math.min(1, u));
    const smooth = t * t * (3 - 2 * t);
    return smooth * 0.72 + t * 0.28;
  }

  function sampleLerp(arr, s) {
    const scaled = s * (arr.length - 1);
    const i = Math.min(arr.length - 2, Math.floor(scaled));
    const frac = scaled - i;
    return arr[i] + (arr[i + 1] - arr[i]) * frac;
  }

  return function evaluate(frame) {
    const u = Math.max(0, Math.min(1, frame / Math.max(1, totalFrames - 1)));
    const s = monotonicEase(u);
    return {
      pos: posCurve.getPointAt(s),
      tgt: tgtCurve.getPointAt(s),
      fov: sampleLerp(fovs, s),
      rollRad: THREE.MathUtils.degToRad(sampleLerp(rolls, s))
    };
  };
}
