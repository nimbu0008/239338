/**
 * puppet_lit_variable_outline_v2.js
 * Drop-in upgrades fixing:
 *  1. Flat uniform lineWidth -> variable-width dark-plum shadow-side-thick outline
 *  2. Unlit MeshBasicMaterial -> scene-light-reactive material receiving sun/night/lamp color
 *  3. Crab-walk side shuffling -> heading-aligned 3/4 bodyTurn + planted depth-staggered stride
 */

export const PLUM_INK_HEX = '#201628';

/**
 * Draws a hand-inked variable-width contour:
 * thin lit edge (3.0px) on the sun side, thick shadow edge (6.4px) on the bottom/shadow side.
 */
export function strokeVariableWidthOutline(ctx, drawPathFn, {
  inkColor = PLUM_INK_HEX,
  litWidth = 3.0,
  shadowExtra = 3.4,
  shadowOffsetX = 1.8,
  shadowOffsetY = 2.6
} = {}) {
  ctx.save();
  ctx.strokeStyle = inkColor;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Pass 1: Offset thickened shadow-side ink pass (creates uneven hand-drawn weight!)
  ctx.save();
  ctx.translate(shadowOffsetX, shadowOffsetY);
  drawPathFn(ctx);
  ctx.lineWidth = litWidth + shadowExtra;
  ctx.stroke();
  ctx.restore();

  // Pass 2: Clean inner base outline around full silhouette
  drawPathFn(ctx);
  ctx.lineWidth = litWidth;
  ctx.stroke();
  ctx.restore();
}

/**
 * Creates a scene-light-reactive puppet material (NEVER flat unlit MeshBasicMaterial).
 */
export function createLitPuppetMaterial(THREE, canvasTex) {
  canvasTex.colorSpace = THREE.SRGBColorSpace;
  canvasTex.anisotropy = 4;
  return new THREE.MeshLambertMaterial({
    map: canvasTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    emissive: new THREE.Color('#18131d'),
    emissiveIntensity: 0.18 // Keeps plum ink readable in dark storm without glowing white!
  });
}

/**
 * Computes heading-aligned torso turn & non-crab depth-staggered stride from world velocity.
 */
export function computeHeadingStride(dxWorld, dzWorld, camRightX, camRightZ, phase, speedAmp = 1.0) {
  const speed = Math.hypot(dxWorld, dzWorld);
  if (speed < 0.002) {
    return { bodyTurn: 0, frontFoot: { dx: 0, dy: 0 }, rearFoot: { dx: 0, dy: 0 }, isMoving: false };
  }
  const sideDot = (dxWorld * camRightX + dzWorld * camRightZ) / speed; // -1 left, +1 right
  const bodyTurn = Math.max(-0.52, Math.min(0.52, sideDot * 0.50));
  const step = Math.sin(phase);
  const liftA = Math.max(0, Math.cos(phase));
  const liftB = Math.max(0, -Math.cos(phase));
  return {
    isMoving: true,
    bodyTurn,
    // Grounded stance foot has dy=0; swinging foot lifts clearly with forward bias matching heading!
    frontFoot: { dx: step * 0.38 * speedAmp * Math.sign(sideDot || 1), dy: -liftA * 0.095 * speedAmp },
    rearFoot:  { dx: -step * 0.38 * speedAmp * Math.sign(sideDot || 1), dy: -liftB * 0.095 * speedAmp }
  };
}
